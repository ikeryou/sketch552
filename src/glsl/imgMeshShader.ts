
export class ImgMeshShader {
  public uniforms:any = {
    tDiffuse:{value: null},
    brightness:{value: 0.0},
    contrast:{value: 0.0},
    alpha:{value: 1.0},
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

    varying vec2 vUv;

    void main(void) {
      vec2 uv = vUv;
      vec4 dest = texture2D(tDiffuse, uv);

      dest.rgb += brightness;
      dest.rgb = (dest.rgb - 0.5) / (1.0 - contrast) + 0.5;
      dest.a *= alpha;
      
      gl_FragColor = dest;
    }`;

  constructor() {
  }
}