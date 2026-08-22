precision mediump float;

varying vec2 vUv;
uniform sampler2D uTexture;
uniform float uTime;
uniform float uBeat;

float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

void main() {
  vec2 uv = vUv;

  float segment = 120.0; // 分割数
  float gapRatio = 0.5; // 隙間の割合
  float amount = 0.35; // ジャンプ量の最大値

  float segmentX = floor(uv.x * segment) / segment;
  float sliceLocalX = fract(uv.x * segment);

  // 隙間部分は黒で塗りつぶす
  if (sliceLocalX > gapRatio) {
    gl_FragColor = vec4(vec3(0.0), 1.0);
    return;
  }

  // スライスIDと時間をシード値にして上下対象のランダムな値を生成
  float randVal = random(vec2(segmentX, floor(uTime * 5.0))) * 2.0 - 1.0;
  float jumpOffset = randVal * amount * uBeat; // uBeatが0に減衰すると、変位も0に戻る

  // 上下変位の大きさに比例して、RGBチャンネルのY座標をずらす
  float shift = jumpOffset * 0.25;

  float rY = uv.y + jumpOffset + shift;
  float gY = uv.y + jumpOffset;
  float bY = uv.y + jumpOffset - shift;

  // 各チャンネルのY座標が0.0から1.0の範囲内にあるかをチェックし、範囲外の場合は黒で塗りつぶす
  float r = (rY >= 0.0 && rY <= 1.0) ? texture2D(uTexture, vec2(uv.x, rY)).r : 0.0;
  float g = (gY >= 0.0 && gY <= 1.0) ? texture2D(uTexture, vec2(uv.x, gY)).g : 0.0;
  float b = (bY >= 0.0 && bY <= 1.0) ? texture2D(uTexture, vec2(uv.x, bY)).b : 0.0;

  gl_FragColor = vec4(r, g, b, 1.0);
}