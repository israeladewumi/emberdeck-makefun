// EMBERDECK input: mouse click regions registered by the renderer each
// frame, plus keyboard shortcuts (1-9 play a card, E end turn, C codex).

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.regions = [];
    this.hover = null;
    this.onAction = () => {};
    canvas.addEventListener("click", (event) => {
      const p = this.toGame(event);
      const region = [...this.regions].reverse().find((r) => this.inside(r, p));
      if (region) this.onAction(region);
    });
    canvas.addEventListener("mousemove", (event) => {
      const p = this.toGame(event);
      this.hover = [...this.regions].reverse().find((r) => this.inside(r, p)) || null;
      canvas.style.cursor = this.hover ? "pointer" : "default";
    });
    window.addEventListener("keydown", (event) => {
      this.onAction({ action: "key", key: event.key.toLowerCase() });
    });
  }

  toGame(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * this.canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * this.canvas.height,
    };
  }

  inside(region, p) {
    return p.x >= region.x && p.x <= region.x + region.w && p.y >= region.y && p.y <= region.y + region.h;
  }

  setRegions(regions) {
    this.regions = regions;
  }
}
