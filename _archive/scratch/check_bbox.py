import cv2
import numpy as np

def check_bbox():
    img = cv2.imread('public/logo.png', cv2.IMREAD_UNCHANGED)
    if img is None:
        print("Error: Could not load public/logo.png")
        return
    
    h, w, c = img.shape
    print(f"Image dimensions: {w}x{h}, channels: {c}")
    
    if c == 4:
        # Check alpha channel for non-zero values
        alpha = img[:, :, 3]
        coords = cv2.findNonZero(alpha)
        if coords is not None:
            x, y, cw, ch = cv2.boundingRect(coords)
            print(f"Bounding box based on alpha: x={x}, y={y}, w={cw}, h={ch}")
            print(f"Margins - Top: {y}, Bottom: {h - (y + ch)}, Left: {x}, Right: {w - (x + cw)}")
        else:
            print("Alpha channel is completely empty/transparent")
    else:
        # 3 channels, check for non-white/non-black pixels depending on background
        # Let's check gray value != 255 (if white background)
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        _, thresh = cv2.threshold(gray, 240, 255, cv2.THRESH_BINARY_INV)
        coords = cv2.findNonZero(thresh)
        if coords is not None:
            x, y, cw, ch = cv2.boundingRect(coords)
            print(f"Bounding box based on threshold: x={x}, y={y}, w={cw}, h={ch}")
            print(f"Margins - Top: {y}, Bottom: {h - (y + ch)}, Left: {x}, Right: {w - (x + cw)}")
        else:
            print("Image seems to be empty/white")

if __name__ == '__main__':
    check_bbox()
