import cv2
import numpy as np

def crop_text():
    # Load original logo
    img = cv2.imread('C:/web development/zayd binu thaabit/public/logo_original.png', cv2.IMREAD_UNCHANGED)
    if img is None:
        print("Error: Could not load logo_original.png")
        return
        
    b, g, r, a = cv2.split(img)
    coords = cv2.findNonZero(a)
    x, y, w, h = cv2.boundingRect(coords)
    print(f"Bounding box: x={x}, y={y}, w={w}, h={h}")
    
    # Crop the bottom part containing the text (from y + 70% of h to y + h)
    text_start_y = y + int(h * 0.65)
    text_crop = img[text_start_y:y+h, x:x+w]
    
    # Let's save this cropped image
    cv2.imwrite('C:/web development/zayd binu thaabit/public/logo_text_only.png', text_crop)
    print("Successfully saved logo_text_only.png")

if __name__ == '__main__':
    crop_text()
