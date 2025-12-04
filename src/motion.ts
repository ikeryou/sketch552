import { CircleGeometry, Color, DoubleSide, Mesh, MeshBasicMaterial } from "three";
import { MyObject3D } from "./webgl/myObject3D";
import { Util } from "./libs/util";
import { Func } from "./core/func";

export class Motion extends MyObject3D {
  private _balls: Array<{
    mesh: Mesh
    cnt: number
    noise: number
  }> = [];

  private _line: number = 3

  constructor() {
    super();

    let i = 0
    const num = this._line * this._line
    while (i < num) {
      const color = new Color(Util.random(0, 1), Util.random(0, 1), Util.random(0, 1))
      const seg = 32
      const ball = new Mesh(
        new CircleGeometry(0.5, seg),
        new MeshBasicMaterial({color:color, transparent:true, side:DoubleSide})
      )
      this.add(ball)
      this._balls.push({
        mesh: ball,
        cnt: 0,
        noise: Util.random(0.1, 2)
      })
      ball.visible = Util.hit(3)
      i++
    }

    this.reset()
    this._update()
  }


  public reset(): void {
    for (const ball of this._balls) {
      const color = new Color(0x000000).offsetHSL(80 + Util.range(10), 1, 0.5)
      ;(ball.mesh.material as MeshBasicMaterial).color = color
    }
  }


  public getColor(): Color {
    return (Util.randomArr(this._balls).mesh.material as MeshBasicMaterial).color as Color
  }


  protected _update(): void {
    super._update();

    const sw = Math.min(Func.sw(), Func.sh()) * 0.5

    const baseSize = sw / this._line

    this._balls.forEach((ball, i) => {
      const ix = i % this._line
      const iy = Math.floor(i / this._line)
      ball.mesh.position.x = ix * baseSize - sw * 0.5 + baseSize * 0.5
      ball.mesh.position.y = iy * baseSize - sw * 0.5 + baseSize * 0.5

      const s = baseSize * Util.map(Math.sin(ball.cnt * 0.10 * ball.noise), 0.01, 1, -1, 1)
      ball.mesh.scale.set(s, s, s)
    })

    this.rotation.z += 0.1
  }
}