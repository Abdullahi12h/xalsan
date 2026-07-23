import cv2
import numpy as np

def crop_emblem():
    img = cv2.imread('public/logo_original.png')
    if img is None:
        print("Error: Could not load public/logo_original.png")
        return
        
    h, w, c = img.shape
    print(f"Loaded image: {w}x{h}")
    
    # The emblem is in the center. Let's find green/gold pixels in the center area.
    # Let's convert to HSV to threshold green and gold colors.
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    
    # We want to find the circular emblem. Let's define the mask for green and gold.
    # Green range
    lower_green = np.array([35, 40, 40])
    upper_green = np.array([85, 255, 255])
    mask_green = cv2.inRange(hsv, lower_green, upper_green)
    
    # Gold/Yellow range
    lower_gold = np.array([10, 50, 50])
    upper_gold = np.array([30, 255, 255])
    mask_gold = cv2.inRange(hsv, lower_gold, upper_gold)
    
    mask = cv2.bitwise_or(mask_green, mask_gold)
    
    # Find contours in the mask
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    # Filter contours that are near the center and have a reasonable size
    center_x, center_y = w // 2, h // 2
    best_contour = None
    min_dist = float('inf')
    
    for cnt in contours:
        x, y, cw, ch = cv2.boundingRect(cnt)
        # Bounding box center
        bc_x = x + cw // 2
        bc_y = y + ch // 2
        
        # Calculate distance to image center
        dist = np.sqrt((bc_x - center_x)**2 + (bc_y - center_y)**2)
        
        # We expect the emblem to be centered and of a decent size (e.g. w > 100, h > 100)
        if cw > 150 and ch > 150 and cw < 500 and ch < 500:
            if dist < min_dist:
                min_dist = dist
                best_contour = (x, y, cw, ch)
                
    if best_contour is not None:
        x, y, cw, ch = best_contour
        print(f"Found emblem bounding box: x={x}, y={y}, w={cw}, h={ch}, center_dist={min_dist}")
        
        # Crop the emblem with a bit of padding
        padding = 10
        x_start = max(0, x - padding)
        y_start = max(0, y - padding)
        x_end = min(w, x + cw + padding)
        y_end = min(h, y + ch + padding)
        
        cropped = img[y_start:y_end, x_start:x_end]
        
        # Save cropped emblem
        cv2.imwrite('public/logo_cropped_emblem.png', cropped)
        print("Successfully saved public/logo_cropped_emblem.png")
    else:
        print("Could not find emblem contour, cropping center 250x250 pixels as fallback")
        fallback_crop = img[center_y-125:center_y+125, center_x-125:center_x+125]
        cv2.imwrite('public/logo_cropped_emblem.png', fallback_crop)

if __name__ == '__main__':
    crop_emblem()
