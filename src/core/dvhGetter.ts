import { Resize } from '../libs/resize'
import { Update } from '../libs/update'

export class DvhGetter {
  private static _instance: DvhGetter

  public val: number = 0

  private _tg: HTMLElement | undefined
  private _getNum: number = 0

  constructor() {
    this._tg = document.querySelector('.js-dvh') as HTMLElement
    if (this._tg == null) {
      this._tg = document.createElement('div')
      document.body.append(this._tg)
      this._tg.classList.add('js-dvh')
    }

    Update.instance.add(() => {
      this._eUpdate()
    })

    Resize.instance.add(() => {
      this._eResize()
    })

    this._eUpdate()
    this._eResize()
  }

  public static get instance(): DvhGetter {
    if (!this._instance) {
      this._instance = new DvhGetter()
    }
    return this._instance
  }

  private _eUpdate(): void {
    if (this._tg != undefined && this._getNum < 100) {
      this.val = this._tg.clientHeight
      this._getNum++
    }
  }

  private _eResize(): void {
    this._getNum = 0
  }
}
