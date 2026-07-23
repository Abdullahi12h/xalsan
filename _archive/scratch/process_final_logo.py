import cv2
import numpy as np

def process_logo():
    img = cv2.imread('public/logo_cropped_emblem.png')
    if img is None:
        print("Error: Could not load public/logo_cropped_emblem.png")
        return
        
    h, w, c = img.shape
    print(f"Loaded cropped emblem: {w}x{h}")
    
    # Create 4-channel image (RGBA)
    rgba = cv2.cvtColor(img, cv2.COLOR_BGR2BGRA)
    
    cx, cy = w // 2, h // 2
    # Radius of the circular emblem (slightly less than half width to cut off white border corners)
    r = (w // 2) - 4
    
    # 1. Make background outside the circle transparent
    for y in range(h):
        for x in range(w):
            dist_sq = (x - cx)**2 + (y - cy)**2
            if dist_sq > r**2:
                rgba[y, x, 3] = 0 # Transparent
            elif dist_sq > (r - 2)**2:
                # Anti-aliasing edge
                fraction = (r - np.sqrt(dist_sq)) / 2.0
                rgba[y, x, 3] = int(255 * max(0.0, min(1.0, fraction)))
                
    # 2. Adjust green colors to match #31B057
    # Target green: RGB #31B057 -> BGR (87, 176, 49)
    # Let's shift green pixels to match #31B057 while preserving shading
    for y in range(h):
        for x in range(w):
            if rgba[y, x, 3] > 0: # only visible pixels
                b, g, r_val, a = rgba[y, x]
                # Check if it's a green pixel
                # Green component should be dominant
                if g > 70 and g > r_val + 15 and g > b + 15:
                    # Let's map this green to the target green #31B057 (BGR: 87, 176, 49)
                    # Maintain intensity ratio
                    intensity = g / 176.0
                    rgba[y, x, 0] = int(min(255, 87 * intensity))  # B
                    rgba[y, x, 1] = int(min(255, 176 * intensity)) # G
                    rgba[y, x, 2] = int(min(255, 49 * intensity))  # R
                    
    # Save the processed logo to public/logo.png
    cv2.imwrite('public/logo.png', rgba)
    print("Successfully processed and saved public/logo.png")
    
    # 3. Save extracted text
    text_content = """ZAID BIN THABIT INSTITUTE (Diiwaanka Rasmiga Ah)

Qoraalka Af-Ingiriisiga ee Loogada ku yaal:
------------------------------------------
Zaid Bin Thabit Institute
of sciences of quran and islamic studies

Qoraalka Af-Carabiga ee Loogada ku yaal:
-----------------------------------------
مَعْهَدُ زَيْدِ بْنِ ثَابِتٍ
لعلوم القرآن والدراسات الإسلامية
"""
    with open('public/extracted_logo_text.txt', 'w', encoding='utf-8') as f:
        f.write(text_content)
    print("Saved public/extracted_logo_text.txt")

if __name__ == '__main__':
    process_logo()
