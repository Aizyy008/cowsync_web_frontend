declare module 'three/examples/jsm/loaders/GLTFLoader' {
    import { Loader } from 'three';
    import { GLTF } from 'three/examples/jsm/loaders/GLTFLoader';
  
    export class GLTFLoader extends Loader {
      constructor();
      load(
        url: string,
        onLoad: (gltf: GLTF) => void,
        onProgress?: (event: ProgressEvent) => void,
        onError?: (error: Error) => void
      ): void;
    }
  }
  