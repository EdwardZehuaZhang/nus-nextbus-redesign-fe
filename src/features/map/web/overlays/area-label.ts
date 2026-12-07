// Helper function to create area label with outline
export const createAreaLabel = (
  map: google.maps.Map,
  position: { lat: number; lng: number },
  text: string,
  color: string
): google.maps.OverlayView | null => {
  if (typeof window === 'undefined' || !window.google) return null;

  class TextOverlay extends google.maps.OverlayView {
    private position: google.maps.LatLng;
    private text: string;
    private color: string;
    private div: HTMLDivElement | null = null;
    private fontSize: number = 14; // Default font size

    constructor(position: google.maps.LatLng, text: string, color: string) {
      super();
      this.position = position;
      this.text = text;
      this.color = color;
    }

    onAdd() {
      const div = document.createElement('div');
      div.style.position = 'absolute';
      div.style.fontSize = `${this.fontSize}px`;
      div.style.fontWeight = 'bold';
      div.style.color = this.color;
      div.style.textShadow = `
        -1px -1px 0 #fff,
        1px -1px 0 #fff,
        -1px 1px 0 #fff,
        1px 1px 0 #fff,
        -2px 0 0 #fff,
        2px 0 0 #fff,
        0 -2px 0 #fff,
        0 2px 0 #fff
      `;
      div.style.padding = '4px 8px';
      div.style.whiteSpace = 'pre-line';
      div.style.textAlign = 'center';
      div.style.userSelect = 'none';
      div.style.pointerEvents = 'none';
      div.textContent = this.text;

      this.div = div;
      const panes = this.getPanes();
      panes?.overlayLayer.appendChild(div);
    }

    draw() {
      if (!this.div) return;
      const overlayProjection = this.getProjection();
      const position = overlayProjection.fromLatLngToDivPixel(this.position);
      if (position) {
        this.div.style.left = position.x - this.div.offsetWidth / 2 + 'px';
        this.div.style.top = position.y - this.div.offsetHeight / 2 + 'px';
      }
    }

    onRemove() {
      if (this.div) {
        this.div.parentNode?.removeChild(this.div);
        this.div = null;
      }
    }

    // Method to update font size dynamically
    updateFontSize(newSize: number) {
      this.fontSize = newSize;
      if (this.div) {
        this.div.style.fontSize = `${this.fontSize}px`;
        // Redraw to recenter the label with new size
        this.draw();
      }
    }
  }

  const overlay = new TextOverlay(
    new google.maps.LatLng(position.lat, position.lng),
    text,
    color
  );
  overlay.setMap(map);
  return overlay;
};
