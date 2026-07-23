import subprocess
import cv2
import numpy as np

def restore_and_crop():
    # Run git show to get raw binary bytes of the original logo
    try:
        raw_bytes = subprocess.check_output(['git', 'show', 'HEAD:public/logo.png'])
    except Exception as e:
        print(f"Error running git command: {e}")
        return
        
    # Save the original logo safely
    with open('public/logo_original.png', 'wb') as f:
        f.write(raw_bytes)
    print("Saved public/logo_original.png successfully")

    # Now load it with OpenCV
    img = cv2.imdecode(np.frombuffer(raw_bytes, np.uint8), cv2.IMREAD_UNCHANGED)
    if img is None:
        print("Error: Could not decode image bytes")
        return
        
    print(f"Loaded image with shape: {img.shape}")
    
    # Let's crop the text area
    # If the image is 1024x1024, let's find the bounding box
    if img.shape[2] == 4:
        b, g, r, a = cv2.split(img)
        coords = cv2.findNonZero(a)
        x, y, w, h = cv2.boundingRect(coords)
    else:
        # Fallback if no alpha channel
        x, y, w, h = 0, 0, img.shape[1], img.shape[0]
        
    print(f"Bounding box: x={x}, y={y}, w={w}, h={h}")
    
    # The text is in the lower part (e.g. from 60% of h to the bottom)
    text_start_y = y + int(h * 0.60)
    text_crop = img[text_start_y:y+h, x:x+w]
    
    # Save the cropped text
    cv2.imwrite('public/logo_text_only.png', text_crop)
    print("Successfully saved public/logo_text_only.png")

if __name__ == '__main__':
    restore_and_crop()
