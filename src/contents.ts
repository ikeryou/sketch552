
import { CanvasMain } from "./canvasMain";
import { MyDisplay } from "./core/myDisplay";

export class Contents extends MyDisplay {

  protected _canvas:CanvasMain

  constructor(opt:any) {
    super(opt)

    this._canvas = new CanvasMain({
      el:this.el.querySelector('canvas') as HTMLCanvasElement,
    })

    this._resize()
  }


  protected _update(): void {
    super._update();
  }


  protected _resize(): void {
    super._resize();
  }
}