import * as THREE from 'three';
import { OrthographicCamera } from './core/Camera';
import { Three } from './core/Three';
import fragment from './shaders/fragment.glsl';
import vertex from './shaders/vertex.glsl';

export class App extends Three {
  private readonly camera: OrthographicCamera;
  private mesh!: THREE.Mesh;

  private canvas!: HTMLCanvasElement;
  private textTexture!: THREE.CanvasTexture;

  // 表示する単語のリスト
  private words: string[] = ['Whereof', 'one', 'cannot', 'speak', 'thereof', 'one', 'must', 'be', 'silent'];
  private wordIndex = 0;

  private beatValue = 0; // ビートの加速度
  private lastBeatTime = 0; // 前回ビートが発生した時間
  private beatInterval = 1.0; // ビートの間隔（秒）

  constructor(canvas: HTMLCanvasElement) {
    super(canvas);

    this.camera = new OrthographicCamera({ left: -1, right: 1, top: 1, bottom: -1, near: 0.1, far: 10 });
    this.camera.position.z = 1;

    this.init();

    window.addEventListener('resize', this.resize.bind(this));
    this.renderer.setAnimationLoop(this.animate.bind(this));
  }

  private init() {
    this.initTextCanvas();
    this.updateTextCanvas(this.words[this.wordIndex] as string);
    this.createGeometry();
  }

  // テキストを描画するためのキャンバスを初期化
  private initTextCanvas() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;

    this.textTexture = new THREE.CanvasTexture(this.canvas);
    // ドット感を際立たせるため、テクスチャ補間をNearest（ドット絵風）に設定
    this.textTexture.minFilter = THREE.NearestFilter;
    this.textTexture.magFilter = THREE.NearestFilter;
  }

  // キャンバスにテキストを描画し、テクスチャを更新
  private updateTextCanvas(word: string) {
    const ctx = this.canvas.getContext('2d') as CanvasRenderingContext2D;

    // 前回の描画をクリア
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 白文字を画面中央に描画
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 180px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(word, this.canvas.width / 2, this.canvas.height / 2);

    // テクスチャを更新
    this.textTexture.needsUpdate = true;
  }

  private createGeometry() {
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      uniforms: {
        uTexture: { value: this.textTexture },
        uTime: { value: 0 },
        uBeat: { value: 0 },
      },
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.scene.add(this.mesh);
  }

  // ビートの更新とテキストの切り替えを行う
  private updateBeat(time: number) {
    if (time - this.lastBeatTime > this.beatInterval) {
      this.lastBeatTime = time;
      this.beatValue = 1.0;

      // 単語を順繰りで切り替え
      this.wordIndex = (this.wordIndex + 1) % this.words.length;
      this.updateTextCanvas(this.words[this.wordIndex] as string);
    }
    // ビートの減衰
    this.beatValue *= 0.85;
  }

  private animate() {
    // 経過時間を取得
    const time = this.clock.getElapsedTime();

    this.updateBeat(time);

    const meshMaterial = this.mesh.material as THREE.ShaderMaterial;

    if (meshMaterial.uniforms.uTime) {
      meshMaterial.uniforms.uTime.value = time;
    }

    if (meshMaterial.uniforms.uBeat) {
      meshMaterial.uniforms.uBeat.value = this.beatValue;
    }

    this.renderer.render(this.scene, this.camera);
  }

  private resize() {
    // this.camera.update();
  }
}

const app = new App(document.getElementById('webgl') as HTMLCanvasElement);

window.addEventListener('beforeunload', () => {
  app.dispose();
});
