export class CubeShader {
  public uniforms:any = {
    tDiffuse:{value: null},
    brightness:{value: 0.2},
    contrast:{value: 0.5},
    alpha:{value: 1.0},
    mosaic:{value: 0.0},
    mosaicSize:{value: 1.0},
  };

  public vertexShader: string = /* glsl */ `
    varying vec2 vUv;

    void main(){
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`;

  public fragmentShader: string = /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float alpha;
    uniform float brightness;
    uniform float contrast;
    uniform float mosaic;
    uniform float mosaicSize;
    
    varying vec2 vUv;

    void main(void) {
      vec2 uv = vUv;

      // モザイク
      uv = mix(uv, floor(uv * mosaicSize) / mosaicSize, mosaic);

      // uv.y = 0.5;

      vec4 dest = texture2D(tDiffuse, uv);

      dest.rgb += brightness;
      dest.rgb = (dest.rgb - 0.5) / (1.0 - contrast) + 0.5;
      dest.a *= alpha;
      
      gl_FragColor = dest;
    }`;

  constructor() {
  }
}