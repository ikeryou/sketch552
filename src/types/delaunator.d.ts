declare module 'delaunator' {
  class Delaunator<T = number> {
    constructor(points: Array<[number, number]> | ArrayLike<number>);
    static from(points: Array<[number, number]> | ArrayLike<number>): Delaunator<number>;
    triangles: Uint32Array;
    halfedges: Int32Array;
    hull: Uint32Array;
    coords: ArrayLike<number> | undefined;
  }
  export default Delaunator;
}

