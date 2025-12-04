import { Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, Vector2 } from "three";
import { Func } from "./core/func";
import Delaunator from "delaunator";
import { Canvas } from "./webgl/canvas";
import { Motion } from "./motion";
import { Capture } from "./webgl/capture";
import { Cube } from "./cube";
import { ImgMesh } from "./webgl/imgMesh";
import { Util } from "./libs/util";
import { MousePointer } from "./core/mousePointer";
import { Tween } from "./core/tween";


export class CanvasMain extends Canvas {

  private _con: Object3D;
  private _motion: Motion;
  private _capture: Capture;
  private _imgCon: Object3D;
  private _imgs: Array<Cube> = [];
  private _lines: Array<Mesh> = [];
  private _test: ImgMesh;
  private _nowImg: number = 0;
  private _pos: Array<[number, number]> = [];
  private _range: number = 1;
  private _num: number = Func.val(200, 500);
  private _mouse: Vector2 = new Vector2();
  private _bgColor: number = 0x000000;
  private _lineColor: number = 0xffffff;
  private _lineMat: MeshBasicMaterial;
  private _resetCnt: number = 0;

  constructor(opt: any) {
    super(opt);
    this._con = new Object3D()
    this.mainScene.add(this._con)

    this._capture = new Capture(this._num)

    this._motion = new Motion()
    this._capture.add(this._motion)

    this._imgCon = new Object3D()
    this.mainScene.add(this._imgCon)

    const geo = new PlaneGeometry(1, 1)
    this._lineMat = new MeshBasicMaterial({
      color:this._lineColor,
      transparent:true,
      opacity:1,
    })
    for (let i = 0; i < this._num; i++) {
      const line = new Mesh(
        geo,
        this._lineMat
      )
      ;(line as any)['myId'] = i
      this._imgCon.add(line)
      this._lines.push(line)

      const img = new Cube(geo)
      img.init()
      this._imgCon.add(img)
      this._imgs.push(img)
    }

    this._test = new ImgMesh(this._capture.texture())
    this.mainScene.add(this._test)
    this._test.visible = false
    
    this._resize()
    this._renderAll()
    this._reset()
  }

  protected _reset(): void {
    this._pos = []
    this._motion.reset()
    this._range = Util.random(1, 100)

    // this._lineMat.color = new Color(Util.random(0, 1), Util.random(0, 1), Util.random(0, 1))
    // this._lineMat.opacity = Func.val(0.2, 0.75)

    const w = this.renderSize.width
    const h = this.renderSize.height
    // this._pos.push([-w * 0.5, h * 0.5])
    // this._pos.push([w * 0.5, h * 0.5])
    // this._pos.push([w * 0.5, -h * 0.5])
    // this._pos.push([-w * 0.5, -h * 0.5])
    for(let i = 0; i < 4; i++) {
      this._pos.push([Util.random(-w * 0.5, w * 0.5), Util.random(-h * 0.5, h * 0.5)])
    }

    const blur = this._resetCnt % 2 == 0 ? 10 : Util.randomInt(1, 3);
    const contrast = this._resetCnt % 2 == 0 ? 10 : Util.random(1, 5);

    Tween.set(this.el, {
      filter: `blur(${blur}px) brightness(${Util.random(1, 2)}) contrast(${contrast}) hue-rotate(${Util.random(0, 360)}deg) saturate(${Util.random(1, 2)})`,
    })

    this._resetCnt++
  }


  protected _update(): void {
    super._update();

    const w = this.renderSize.width
    const h = this.renderSize.height

    this._mouse.x += (MousePointer.instance.normal.x * (w * 0.5) - this._mouse.x) * 0.5
    this._mouse.y += (MousePointer.instance.normal.y * (h * 0.5) * -1 - this._mouse.y) * 0.5

    const range = this._range
    this._pos.push([this._mouse.x + Util.range(range), this._mouse.y + Util.range(range)])
    if(this._c >= this._num * 0.5) {
      this._c = 0
      this._reset()
    }

    if(this.isNowRenderFrame()) {
      if(this._pos.length > 0) {
        const delaunay = Delaunator.from(this._pos);

        const data: Array<{ x: number, y: number, r: number, pA: Vector2, pB: Vector2, pC: Vector2 }> = []
        const tri = delaunay.triangles
        let i = 0
        while(i < tri.length) {
          const a = tri[i + 0]
          const b = tri[i + 1]
          const c = tri[i + 2]
          const p0 = this._pos[a]
          const p1 = this._pos[b]
          const p2 = this._pos[c]

          const p = this._getTriPoint(
            new Vector2(p0[0], p0[1]),
            new Vector2(p1[0], p1[1]),
            new Vector2(p2[0], p2[1])
          )
          data.push(p)

          i += 3
        }

        if(data.length > 0) {
          this._imgs.forEach((img, i) => {
            const imgPos = data[i % data.length]
            img.position.x = imgPos.x
            img.position.y = imgPos.y
            let imgW = 0
            let imgH = 0
            if (w > h) {
              imgH = imgPos.r * 2
              imgW = w * (imgH / h)
            } else {
              imgW = imgPos.r * 2
              imgH = h * (imgW / w)
            }
            img.scale.set(imgW * 2, imgH * 2, 1)
            img.visible = (i < data.length)

            const line = this._lines[i]
            if(line != undefined) {
              let ok = true
              line.visible = (i < data.length && ok)
              this._setLinePos(line, imgPos.pA, imgPos.pB)
              // ;(line.material as MeshBasicMaterial).color = this._motion.getColor()
              // ;(line.material as MeshBasicMaterial).opacity = Util.map(i, 0, this._lines.length, 0.1, 0.5)
            }
          })
        }
      }

      this._render()
      this._render()
      this._render()
      // this._imgCon.visible = false

      // this._test.setTex(this._capture.texture(this._nowImg))
      // this._test.scale.set(this.renderSize.width * 1, this.renderSize.height * 1, 1)

      this.renderer.setClearColor(this._bgColor, 1)
      this.renderer.render(this.mainScene, this.cameraOrth)
    }
  }

  private _render(): void {
    const w = this.renderSize.width
    const h = this.renderSize.height

    this._updateOrthCamera(this.cameraOrth, w, h);
    
    this.renderer.setClearColor(0x000000, 0);
    
    this._capture.render(this.renderer, this.cameraOrth, this._nowImg)

    this._imgs.forEach((img, i) => {
      img.setTex(this._capture.texture((this._nowImg + 1 + i) % this._imgs.length))
    })

    this._nowImg++
    if (this._nowImg >= this._imgs.length) {
      this._nowImg = 0
      this._motion.reset()
    }
  }


  private _renderAll(): void {
    this._imgs.forEach((_img, i) => {
      this.renderer.setClearColor(0x000000, 0)
      this._capture.render(this.renderer, this.cameraOrth, i)
    })
  }


  public isNowRenderFrame(): boolean {
    const it = 2
    return this._c % it == 0
  }


  protected _resize(): void {
    super._resize();

    const w = Func.sw();
    const h = Func.sh();

    const pixelRatio: number = window.devicePixelRatio || 1;

    const kake = 0.2
    this._capture.setSize(w * kake, h * kake)

    this.renderSize.width = w;
    this.renderSize.height = h;

    this._updateOrthCamera(this.cameraOrth, w, h);

    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(w, h);
  }


  private _getTriPoint(pA: Vector2, pB: Vector2, pC: Vector2): { x: number, y: number, r: number, pA: Vector2, pB: Vector2, pC: Vector2 } {

    const a = pB.distanceTo(pC)
    const b = pC.distanceTo(pA)
    const c = pA.distanceTo(pB)

    const p = a + b + c

    const x = (a * pA.x + b * pB.x + c * pC.x) / p
    const y = (a * pA.y + b * pB.y + c * pC.y) / p

    const s = p / 2
    const r = Math.sqrt((s - a) * (s - b) * (s - c) / s)

    return {
      x:x,
      y:y,
      r:r,
      pA:new Vector2(pA.x, pA.y),
      pB:new Vector2(pB.x, pB.y),
      pC:new Vector2(pC.x, pC.y)
    }
  }


  private _setLinePos(mesh: Mesh, a: Vector2, b: Vector2): void {
    let d = a.distanceTo(b) * 1
    // if((mesh as any)['myId'] % 3 == 0) {
    //   d *= 0.25
    // }

    const width = Util.randomInt(1, d * 0.1)
    mesh.scale.set(d, width, 1)

    const x = (a.x + b.x) * 0.5
    const y = (a.y + b.y) * 0.5

    mesh.position.x = x
    mesh.position.y = y

    const dx = b.x - a.x
    const dy = b.y - a.y
    const angle = Math.atan2(dy, dx)
    mesh.rotation.z = angle
  }
}