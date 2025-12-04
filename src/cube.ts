import { Mesh, PlaneGeometry, Texture } from "three";
import { MyObject3D } from "./webgl/myObject3D";
import { MyShader } from "./webgl/myShader";
import { CubeShader } from "./glsl/cubeShader";
import { Util } from "./libs/util";

export class Cube extends MyObject3D {

  private _mesh: Mesh;
  private _shader: MyShader;

  constructor(geo: PlaneGeometry) {
    super();

    this._shader = new MyShader(new CubeShader())

    this._mesh = new Mesh(
      geo,
      this._shader.material
    )
    this.add(this._mesh)

    this._shader.set('brightness', 0)
    // this._shader.set('contrast', Util.random(0.0, 1))

    if(!Util.hit(4)) {
      this._shader.set('mosaic', 1)
      this._shader.set('mosaicSize', Util.randomInt(1, 10))
    }
  }


  public setTex(tex: Texture): void {
    this._shader.set('tDiffuse', tex)
  }


  public alpha(val: number): void {
    this._shader.set('alpha', val)
  }


  protected _update(): void {
    super._update();
  }


  protected _resize(): void {
    super._resize();
  }
}