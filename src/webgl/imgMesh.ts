import { Mesh, PlaneGeometry, Texture } from "three";
import { MyObject3D } from "./myObject3D";
import { MyShader } from "./myShader";
import { ImgMeshShader } from "../glsl/imgMeshShader";

export class ImgMesh extends MyObject3D {

  private _mesh: Mesh;
  private _shader: MyShader;

  constructor(tex: Texture) {
    super();

    this._shader = new MyShader(new ImgMeshShader())
    this._shader.set('tDiffuse', tex)
    this._mesh = new Mesh(
      new PlaneGeometry(1, 1), 
      this._shader.material
    )
    this.add(this._mesh)
  }


  public setTex(tex: Texture): void {
    this._shader.set('tDiffuse', tex)
  }


  protected _update(): void {
    super._update();
  }


  protected _resize(): void {
    super._resize();
  }
}