import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DragControls } from 'three/addons/controls/DragControls.js';

// ==========================================
// 1. DỮ LIỆU NỘI DUNG 1 HỘP MẸ + 4 HỘP CON
// ==========================================
const PRODUCTS = {
  hop_me: {
    badge: 'Phân cấp 1 • Hộp Combo Di Sản',
    title: 'Hộp Quà Bánh Mứt Huế',
    heritage: 'Cổng Ngọ Môn • Hoa Sen Ép Kim Cung Đình',
    desc: 'Hộp mẹ đỏ trầm cung đình mở 2 cánh sang hai bên, bên trong lót vàng ấm hổ phách ôm trọn 4 hộp đặc sản chữ nhật ngang vây quanh tiểu cảnh Cổng Ngọ Môn ở trung tâm.',
    ingredients: 'Mứt Gừng Kim Long, Bánh In Ngũ Sắc, Mè Xửng Huế, Mứt Sen Tịnh Tâm.',
    shortName: 'Hộp Mẹ'
  },
  mut_gung: {
    badge: 'Hộp Con 01 • Phía Bắc',
    title: 'Mứt Gừng Kim Long',
    heritage: 'Bối cảnh: Tháp Phước Duyên – Chùa Thiên Mụ',
    desc: 'Lát gừng Kim Long vàng nhạt và sên đường nâu sẫm cay ấm đặc trưng bên bờ sông Hương, tái hiện tháp Phước Duyên cổ kính qua mô hình pop-up dựng đứng.',
    ingredients: 'Gừng tươi Kim Long, đường cát trắng tinh luyện, chút nước cốt chanh.',
    shortName: 'Mứt Gừng Kim Long',
    colorHex: '#1f5c43',
    accentHex: '#e6c47a',
    innerHex: '#254a3a',
    homePos: new THREE.Vector3(0, 0.2, -1.86)
  },
  banh_in: {
    badge: 'Hộp Con 02 • Phía Đông',
    title: 'Bánh In Ngũ Sắc',
    heritage: 'Bối cảnh: Cổng Ngọ Môn & Men Pháp Lam',
    desc: 'Thức bánh tiến vua mang họa tiết chữ Thọ và sắc màu cung đình. Mở nắp 1 chiêm ngưỡng Cổng Ngọ Môn 2 tầng mái ngói vàng xanh; mở nắp 2 khám phá khay bánh tròn & vuông.',
    ingredients: 'Bột nếp rang mịn, đậu xanh đánh nhuyễn, đường phèn, hương hoa bưởi.',
    shortName: 'Bánh In Ngũ Sắc',
    colorHex: '#8b2020',
    accentHex: '#e6c47a',
    innerHex: '#5c1818',
    homePos: new THREE.Vector3(2.94, 0.2, 0)
  },
  me_xung: {
    badge: 'Hộp Con 03 • Phía Tây',
    title: 'Mè Xửng Huế',
    heritage: 'Bối cảnh: Nhã Nhạc Cung Đình Huế',
    desc: 'Vị dẻo thơm ngọt dịu hòa quyện đậu phộng bùi và lớp mè trắng rang giòn, gắn liền với sân khấu mái đình vàng và thanh âm Nhã nhạc cung đình cố đô.',
    ingredients: 'Mạch nha, đường cát, bột năng, đậu phộng rang, mè trắng.',
    shortName: 'Mè Xửng Huế',
    colorHex: '#c48e3c',
    accentHex: '#fff0c4',
    innerHex: '#7d541d',
    homePos: new THREE.Vector3(-2.94, 0.2, 0)
  },
  mut_sen: {
    badge: 'Hộp Con 04 • Phía Nam',
    title: 'Mứt Sen Tịnh Tâm',
    heritage: 'Bối cảnh: Hồ Tịnh Tâm & Hoa Sen Cung Đình',
    desc: 'Hạt sen trắng ngà bùi thanh tao từ hồ Tịnh Tâm, sên đường phèn vừa độ. Pop-up tái hiện mái đình nhỏ giữa hồ xanh cùng hoa sen hồng và lá sen nổi.',
    ingredients: 'Hạt sen tươi Tịnh Tâm, đường phèn, hương sen tự nhiên.',
    shortName: 'Mứt Sen Tịnh Tâm',
    colorHex: '#1e3557',
    accentHex: '#e6c47a',
    innerHex: '#182b47',
    homePos: new THREE.Vector3(0, 0.2, 1.86)
  }
};

const CHILD_IDS = ['mut_gung', 'banh_in', 'me_xung', 'mut_sen'];
const BOX_W = 2.76;
const BOX_D = 1.68;
const BOX_H = 0.72;
const ACTIVE_POS = new THREE.Vector3(0, 0.02, 6.2);
const ACTIVE_SCALE = 1.38;

// Đồng bộ nhãn nút menu Hộp 1 sang "Mứt Gừng Kim Long"
const mutGungNavBtn = document.querySelector('.nav-btn[data-target="mut_gung"]');
if (mutGungNavBtn) mutGungNavBtn.textContent = 'Mứt Gừng Kim Long';

// ==========================================
// 2. HÀM VẼ PROCEDURAL CANVASTEXTURE
// ==========================================
function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, isSRGB = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Vẽ họa tiết góc vuông cung đình (hồi văn lồng)
function drawImperialCorner(ctx, x, y, size, sx, sy, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.08);
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.lineTo(0, 0);
  ctx.lineTo(size, 0);
  ctx.stroke();

  const s1 = size * 0.68;
  ctx.lineWidth = Math.max(1.5, size * 0.055);
  ctx.beginPath();
  ctx.moveTo(size * 0.18, s1);
  ctx.lineTo(size * 0.18, size * 0.18);
  ctx.lineTo(s1, size * 0.18);
  ctx.lineTo(s1, size * 0.42);
  ctx.lineTo(size * 0.42, size * 0.42);
  ctx.lineTo(size * 0.42, size * 0.58);
  ctx.stroke();

  // Điểm vuông nhỏ ở góc trong
  ctx.fillStyle = color;
  ctx.fillRect(size * 0.28, size * 0.28, size * 0.09, size * 0.09);
  ctx.restore();
}

function drawImperialFrame(ctx, w, h, pad, color, cornerSize) {
  ctx.save();
  ctx.strokeStyle = color;
  // Viền ngoài
  ctx.lineWidth = Math.max(3, Math.min(w, h) * 0.01);
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
  // Viền trong mảnh
  const p2 = pad + Math.max(10, cornerSize * 0.26);
  ctx.lineWidth = Math.max(1.5, Math.min(w, h) * 0.004);
  ctx.strokeRect(p2, p2, w - p2 * 2, h - p2 * 2);

  // 4 góc hồi văn cung đình
  drawImperialCorner(ctx, pad, pad, cornerSize, 1, 1, color);
  drawImperialCorner(ctx, w - pad, pad, cornerSize, -1, 1, color);
  drawImperialCorner(ctx, pad, h - pad, cornerSize, 1, -1, color);
  drawImperialCorner(ctx, w - pad, h - pad, cornerSize, -1, -1, color);
  ctx.restore();
}

// Vẽ vân lụa mờ sang trọng
function drawSilkGrain(ctx, w, h, lightAlpha = 0.035, darkAlpha = 0.04) {
  ctx.save();
  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * h;
    ctx.fillStyle = i % 2 === 0 ? `rgba(255,235,190,${lightAlpha})` : `rgba(0,0,0,${darkAlpha})`;
    ctx.fillRect(0, y, w, h / 320);
  }
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.08, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  grad.addColorStop(0, 'rgba(255,220,140,0.08)');
  grad.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// Vẽ hoa sen ép kim vàng (đối xứng tâm hoặc nửa cánh)
function drawGoldLotus(ctx, cx, cy, scale, strokeColor, fillAlpha = 0.14) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const petals = [
    { angle: 0, rx: 28, ry: 88, oy: -48 },
    { angle: -0.44, rx: 24, ry: 78, oy: -42 },
    { angle: 0.44, rx: 24, ry: 78, oy: -42 },
    { angle: -0.88, rx: 22, ry: 68, oy: -34 },
    { angle: 0.88, rx: 22, ry: 68, oy: -34 },
    { angle: -1.32, rx: 19, ry: 56, oy: -25 },
    { angle: 1.32, rx: 19, ry: 56, oy: -25 }
  ];

  petals.forEach((p) => {
    ctx.save();
    ctx.rotate(p.angle);
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.quadraticCurveTo(p.rx * 1.15, p.oy * 0.45, 0, p.oy - p.ry * 0.45);
    ctx.quadraticCurveTo(-p.rx * 1.15, p.oy * 0.45, 0, 12);
    ctx.closePath();
    ctx.fillStyle = `rgba(216,178,110,${fillAlpha})`;
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
    ctx.restore();
  });

  // Đài sen & lá uốn dưới
  ctx.beginPath();
  ctx.ellipse(0, 16, 48, 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(216,178,110,${fillAlpha + 0.08})`;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = strokeColor;
  ctx.stroke();

  // Cuống & họa tiết sóng nhẹ
  ctx.beginPath();
  ctx.moveTo(0, 28);
  ctx.quadraticCurveTo(-18, 65, 0, 108);
  ctx.stroke();

  ctx.restore();
}

// Vẽ texture mặt ngoài 2 cánh cửa Hộp Mẹ (nửa trái / nửa phải ghép thành bông sen lớn)
function createMainDoorTexture(side) {
  const { canvas, ctx } = makeCanvas(512, 768);
  ctx.fillStyle = '#7a1c1c';
  ctx.fillRect(0, 0, 512, 768);
  drawSilkGrain(ctx, 512, 768, 0.025, 0.045);

  const gold = '#d8b26e';
  const goldBright = '#f0d48f';

  // Khung viền 3 cạnh ngoài + viền mảnh cạnh giữa
  const outerPad = 28;
  ctx.strokeStyle = gold;
  ctx.lineWidth = 7;
  ctx.strokeRect(outerPad, outerPad, 512 - outerPad * 2, 768 - outerPad * 2);

  ctx.lineWidth = 2.5;
  ctx.strokeRect(outerPad + 14, outerPad + 14, 512 - (outerPad + 14) * 2, 768 - (outerPad + 14) * 2);

  // Họa tiết góc vuông ở 2 góc ngoài của cánh
  if (side === 'left') {
    drawImperialCorner(ctx, outerPad, outerPad, 68, 1, 1, goldBright);
    drawImperialCorner(ctx, outerPad, 768 - outerPad, 68, 1, -1, goldBright);
  } else {
    drawImperialCorner(ctx, 512 - outerPad, outerPad, 68, -1, 1, goldBright);
    drawImperialCorner(ctx, 512 - outerPad, 768 - outerPad, 68, -1, -1, goldBright);
  }

  // Hoa sen lớn ở chính giữa đường ghép 2 cánh
  const seamX = side === 'left' ? 512 : 0;
  ctx.save();
  // Vòng tròn hào quang ép kim
  ctx.beginPath();
  ctx.arc(seamX, 384, 178, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(216,178,110,0.65)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(seamX, 384, 198, 0, Math.PI * 2);
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = 'rgba(240,212,143,0.45)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.setLineDash([]);

  drawGoldLotus(ctx, seamX, 396, 1.38, goldBright, 0.2);

  // Cành sen phụ trên và dưới
  drawGoldLotus(ctx, 256, 136, 0.48, gold, 0.12);
  drawGoldLotus(ctx, 256, 650, 0.48, gold, 0.12);
  ctx.restore();

  // Chữ dọc trang trí tinh tế
  ctx.save();
  ctx.fillStyle = goldBright;
  ctx.font = '600 22px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  const label = side === 'left' ? 'DI SẢN CỐ ĐÔ' : 'TINH HOA XỨ HUẾ';
  ctx.fillText(label, side === 'left' ? 230 : 282, 704);
  ctx.restore();

  return finalizeTexture(canvas);
}

// Vẽ texture mặt hông & mặt trên/dưới Hộp Mẹ
function createMainSideTexture(wPx = 256, hPx = 768, isHorizontal = false) {
  const { canvas, ctx } = makeCanvas(wPx, hPx);
  ctx.fillStyle = '#7a1c1c';
  ctx.fillRect(0, 0, wPx, hPx);
  drawSilkGrain(ctx, wPx, hPx, 0.025, 0.045);

  const gold = '#d8b26e';
  drawImperialFrame(ctx, wPx, hPx, 20, gold, Math.min(wPx, hPx) * 0.22);

  if (isHorizontal) {
    for (let i = 0; i < 3; i++) {
      drawGoldLotus(ctx, wPx * (0.22 + i * 0.28), hPx * 0.56, 0.52, '#f0d48f', 0.15);
    }
  } else {
    for (let i = 0; i < 3; i++) {
      drawGoldLotus(ctx, wPx * 0.5, hPx * (0.2 + i * 0.3), 0.52, '#f0d48f', 0.15);
    }
  }

  return finalizeTexture(canvas);
}

// Texture mặt trong Hộp Mẹ: vàng ấm hổ phách (#d9ad5b) có vân gấm mờ
function createAmberInnerTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#d9ad5b';
  ctx.fillRect(0, 0, 512, 512);

  // Vân gấm chéo cổ điển
  ctx.strokeStyle = 'rgba(138, 86, 22, 0.11)';
  ctx.lineWidth = 2;
  const step = 42;
  for (let x = -512; x < 1024; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 512, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 512, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  // Viền khung vàng sẫm
  drawImperialFrame(ctx, 512, 512, 18, 'rgba(122, 54, 18, 0.28)', 44);
  return finalizeTexture(canvas);
}

// Vẽ họa tiết nắp 4 hộp con với khung viền góc vuông cung đình và tên rõ nét
function createChildLidTexture(cfg) {
  const { canvas, ctx } = makeCanvas(1024, 620);
  ctx.fillStyle = cfg.colorHex;
  ctx.fillRect(0, 0, 1024, 620);
  drawSilkGrain(ctx, 1024, 620, 0.03, 0.05);

  const gold = cfg.accentHex || '#e6c47a';
  drawImperialFrame(ctx, 1024, 620, 32, gold, 84);

  // Họa tiết biểu trưng mảnh phía trên tiêu đề
  ctx.save();
  ctx.strokeStyle = gold;
  ctx.fillStyle = 'rgba(230, 196, 122, 0.18)';
  if (cfg.id === 'mut_gung') {
    // Biểu tượng tháp Phước Duyên cách điệu
    drawGoldLotus(ctx, 512, 166, 0.56, gold, 0.16);
    ctx.beginPath();
    ctx.moveTo(310, 188);
    ctx.lineTo(420, 188);
    ctx.moveTo(604, 188);
    ctx.lineTo(714, 188);
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (cfg.id === 'banh_in') {
    // Biểu tượng ấn triện tròn chữ Thọ / Ngọ Môn
    ctx.beginPath();
    ctx.arc(512, 152, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = gold;
    ctx.font = '700 46px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('壽', 512, 155);
  } else if (cfg.id === 'me_xung') {
    // Biểu tượng quạt cung đình / trống nhã nhạc
    ctx.beginPath();
    ctx.arc(512, 186, 68, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.stroke();
    for (let i = -3; i <= 3; i++) {
      const a = -Math.PI / 2 + i * 0.42;
      ctx.beginPath();
      ctx.moveTo(512, 186);
      ctx.lineTo(512 + Math.cos(a) * 66, 186 + Math.sin(a) * 66);
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  } else {
    // Hoa sen Tịnh Tâm
    drawGoldLotus(ctx, 512, 174, 0.62, '#f2b8c6', 0.25);
  }
  ctx.restore();

  // Tên sản phẩm chính (cỡ chữ lớn, rõ nét trên mọi màn hình)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Bóng đổ nhẹ tăng độ tương phản (đặc biệt trên nền vàng hổ phách Mè Xửng)
  ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;

  const titleColor = cfg.id === 'me_xung' ? '#fff8e7' : '#f4d996';
  ctx.fillStyle = titleColor;
  const titleText = cfg.title.toUpperCase();
  ctx.font = titleText.length > 16
    ? '700 66px "Playfair Display", Georgia, serif'
    : '700 76px "Playfair Display", Georgia, serif';
  ctx.fillText(titleText, 512, 322);

  // Dải phân cách kim tuyến
  ctx.shadowBlur = 0;
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(270, 396);
  ctx.lineTo(476, 396);
  ctx.moveTo(548, 396);
  ctx.lineTo(754, 396);
  ctx.stroke();
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(512, 384);
  ctx.lineTo(526, 396);
  ctx.lineTo(512, 408);
  ctx.lineTo(498, 396);
  ctx.closePath();
  ctx.fill();

  // Dòng phụ
  ctx.font = '500 32px "Be Vietnam Pro", Arial, sans-serif';
  ctx.fillStyle = cfg.id === 'me_xung' ? '#ffecc2' : '#f0e2c2';
  ctx.fillText(cfg.heritage.replace('Bối cảnh: ', ''), 512, 464);

  ctx.font = '600 22px "Be Vietnam Pro", Arial, sans-serif';
  ctx.fillStyle = gold;
  ctx.fillText('DI SẢN VỊ GIÁC HUẾ', 512, 524);
  ctx.restore();

  return finalizeTexture(canvas);
}

// Nền tấm pop-up bên trong nắp 2
function createPopupBaseTexture(id) {
  const { canvas, ctx } = makeCanvas(512, 320);
  const palettes = {
    mut_gung: ['#1b4d38', '#4fa0b8', '#e6c47a'],
    banh_in: ['#6e1919', '#c9a45c', '#f5e1a4'],
    me_xung: ['#8c5419', '#d4a149', '#fff0c4'],
    mut_sen: ['#152c4a', '#2c6c91', '#f3b7c8']
  };
  const [c1, c2, border] = palettes[id];
  const g = ctx.createLinearGradient(0, 0, 0, 320);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 320);
  drawImperialFrame(ctx, 512, 320, 14, border, 32);

  if (id === 'mut_gung') {
    // Dải sông xanh uốn lượn
    ctx.strokeStyle = 'rgba(126, 214, 232, 0.72)';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(0, 250);
    ctx.bezierCurveTo(160, 190, 340, 280, 512, 220);
    ctx.stroke();
  } else if (id === 'mut_sen') {
    // Gợn sóng mặt hồ
    ctx.strokeStyle = 'rgba(190, 230, 245, 0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(256, 175, 60 + i * 32, 22 + i * 16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  return finalizeTexture(canvas);
}

// Hoa văn mặt bánh In
function createBanhInPatternTexture(baseHex, accentHex) {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((i * Math.PI) / 4);
    ctx.beginPath();
    ctx.ellipse(0, -54, 16, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = accentHex;
  ctx.font = '700 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('壽', 128, 132);
  return finalizeTexture(canvas);
}

// Hạt mè phủ lên miếng Mè Xửng
function createMeXungTexture(baseHex = '#c97a26') {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  // Độ bóng caramel
  const g = ctx.createRadialGradient(90, 90, 12, 128, 128, 160);
  g.addColorStop(0, 'rgba(255,220,140,0.32)');
  g.addColorStop(1, 'rgba(80,32,6,0.28)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  // Các chấm mè trắng rang
  for (let i = 0; i < 95; i++) {
    const sx = ((i * 73) % 236) + 10;
    const sy = ((i * 137) % 236) + 10;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate((i * 1.1) % Math.PI);
    ctx.fillStyle = i % 3 === 0 ? '#f6dfb2' : '#fff5df';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  return finalizeTexture(canvas);
}

// Texture mặt bánh/mứt sen
function createLotusSweetTexture(baseHex) {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(184, 152, 92, 0.45)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((i * Math.PI) / 4);
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, -108);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(218, 178, 86, 0.55)';
  ctx.beginPath();
  ctx.arc(128, 128, 22, 0, Math.PI * 2);
  ctx.fill();
  return finalizeTexture(canvas);
}

// ==========================================
// 3. KHỞI TẠO SCENE, CAMERA, RENDERER
// ==========================================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableRotate = true;
controls.enableZoom = true;
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minPolarAngle = 0.15;
controls.maxPolarAngle = Math.PI / 2.1;
controls.minDistance = 2.8;
controls.maxDistance = 28;

// Ánh sáng ấm cung đình
scene.add(new THREE.AmbientLight(0xfff1dc, 0.85));

const keyLight = new THREE.DirectionalLight(0xffe6bd, 1.9);
keyLight.position.set(7, 13, 10);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -12;
keyLight.shadow.camera.right = 12;
keyLight.shadow.camera.top = 12;
keyLight.shadow.camera.bottom = -12;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xfff3dd, 0.72);
fillLight.position.set(-7, 5, 8);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xd8b26e, 0.95);
rimLight.position.set(-9, 8, -8);
scene.add(rimLight);

// Sàn/đế trưng bày rộng để chứa cả Hộp Mẹ và Hộp Con kéo ra trước
const stageFloor = new THREE.Mesh(
  new THREE.CircleGeometry(15, 72),
  new THREE.MeshStandardMaterial({ color: 0x24100c, roughness: 0.72, metalness: 0.16 })
);
stageFloor.rotation.x = -Math.PI / 2;
stageFloor.receiveShadow = true;
scene.add(stageFloor);

const stageRim = new THREE.Mesh(
  new THREE.TorusGeometry(14.8, 0.08, 16, 96),
  new THREE.MeshStandardMaterial({ color: 0xd8b26e, roughness: 0.35, metalness: 0.75 })
);
stageRim.rotation.x = Math.PI / 2;
stageRim.position.y = 0.02;
scene.add(stageRim);

// Góc nhìn 3/4 isometric responsive cho laptop & điện thoại
function getResponsiveOverview() {
  const aspect = window.innerWidth / window.innerHeight;
  const distFactor = aspect < 0.85 ? 1.58 : aspect < 1.2 ? 1.22 : 1.0;
  return {
    pos: new THREE.Vector3(5.2 * distFactor, 7.6 * distFactor, 11.4 * distFactor),
    target: new THREE.Vector3(0, 0.8, 0)
  };
}

function getResponsiveChildView(stage) {
  const aspect = window.innerWidth / window.innerHeight;
  const distFactor = aspect < 0.85 ? 1.48 : aspect < 1.2 ? 1.18 : 1.0;
  if (stage === 0) {
    return {
      pos: new THREE.Vector3(2.4 * distFactor, 3.8 * distFactor, 10.9 * distFactor),
      target: new THREE.Vector3(0, 0.55, 6.2)
    };
  }
  if (stage === 1) {
    return {
      pos: new THREE.Vector3(2.0 * distFactor, 3.15 * distFactor, 11.3 * distFactor),
      target: new THREE.Vector3(0, 1.35, 6.0)
    };
  }
  // Stage 2: nhìn chéo từ trên xuống để thấy trọn khay 6 ngăn
  return {
    pos: new THREE.Vector3(1.5 * distFactor, 5.2 * distFactor, 10.5 * distFactor),
    target: new THREE.Vector3(0, 0.72, 6.2)
  };
}

const initView = getResponsiveOverview();
camera.position.copy(initView.pos);
controls.target.copy(initView.target);

// ==========================================
// 4. HỘP MẸ NẰM NGANG TRÊN MẶT BÀN (Y = 0)
//    Mở 2 cánh nắp sang trái / phải quanh bản lề cạnh hông
// ==========================================
const redExtMat = new THREE.MeshStandardMaterial({ color: 0x7a1c1c, roughness: 0.44, metalness: 0.14 });
const longSideTexMat = new THREE.MeshStandardMaterial({ map: createMainSideTexture(768, 224, true), roughness: 0.4, metalness: 0.2 });
const shortSideTexMat = new THREE.MeshStandardMaterial({ map: createMainSideTexture(512, 224, true), roughness: 0.4, metalness: 0.2 });
const amberInnerTex = createAmberInnerTexture();
const amberMat = new THREE.MeshStandardMaterial({ map: amberInnerTex, roughness: 0.5, metalness: 0.12 });
const goldMetalMat = new THREE.MeshStandardMaterial({ color: 0xd8b26e, roughness: 0.28, metalness: 0.78 });
const redTileMat = new THREE.MeshStandardMaterial({ color: 0x992424, roughness: 0.4, metalness: 0.15 });
const jadeTileMat = new THREE.MeshStandardMaterial({ color: 0x266c5c, roughness: 0.35, metalness: 0.22 });

const mainBoxGroup = new THREE.Group();
scene.add(mainBoxGroup);

const clickableMeshes = [];
const MAIN_W = 9.4;   // Trục X (trái <-> phải)
const MAIN_D = 6.2;   // Trục Z (sau <-> trước)
const MAIN_H = 1.56;  // Trục Y (chiều cao thân hộp nằm trên mặt bàn)
const WALL_T = 0.2;

function tagProduct(obj, id) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.userData.productId = id;
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

// Đáy hộp tiếp xúc trực tiếp mặt bàn y = 0 (mặt trong lót vàng ấm hổ phách)
const bottomWall = new THREE.Mesh(
  new THREE.BoxGeometry(MAIN_W, WALL_T, MAIN_D),
  [redExtMat, redExtMat, amberMat, redExtMat, redExtMat, redExtMat]
);
bottomWall.position.set(0, WALL_T / 2, 0);
mainBoxGroup.add(bottomWall);

// 4 thành hông dựng đứng xung quanh (mặt ngoài đỏ trầm + họa tiết sen ép kim)
const backWall = new THREE.Mesh(
  new THREE.BoxGeometry(MAIN_W, MAIN_H, WALL_T),
  [redExtMat, redExtMat, goldMetalMat, redExtMat, amberMat, longSideTexMat]
);
backWall.position.set(0, MAIN_H / 2, -MAIN_D / 2 + WALL_T / 2);
mainBoxGroup.add(backWall);

const frontWall = new THREE.Mesh(
  new THREE.BoxGeometry(MAIN_W, MAIN_H, WALL_T),
  [redExtMat, redExtMat, goldMetalMat, redExtMat, longSideTexMat, amberMat]
);
frontWall.position.set(0, MAIN_H / 2, MAIN_D / 2 - WALL_T / 2);
mainBoxGroup.add(frontWall);

const leftWall = new THREE.Mesh(
  new THREE.BoxGeometry(WALL_T, MAIN_H, MAIN_D - WALL_T * 2),
  [amberMat, shortSideTexMat, goldMetalMat, redExtMat, redExtMat, redExtMat]
);
leftWall.position.set(-MAIN_W / 2 + WALL_T / 2, MAIN_H / 2, 0);
mainBoxGroup.add(leftWall);

const rightWall = new THREE.Mesh(
  new THREE.BoxGeometry(WALL_T, MAIN_H, MAIN_D - WALL_T * 2),
  [shortSideTexMat, amberMat, goldMetalMat, redExtMat, redExtMat, redExtMat]
);
rightWall.position.set(MAIN_W / 2 - WALL_T / 2, MAIN_H / 2, 0);
mainBoxGroup.add(rightWall);

// Vách chia ngăn vàng hổ phách & ô góc trang trí nằm phẳng trong lòng hộp
const dividerGroup = new THREE.Group();
mainBoxGroup.add(dividerGroup);

function addDivider(w, h, d, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), amberMat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  dividerGroup.add(mesh);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, 0.04, d + 0.01), goldMetalMat);
  trim.position.set(x, y + h / 2 + 0.01, z);
  dividerGroup.add(trim);
}

// Khung vách chia ngăn bao quanh ô Cổng Ngọ Môn ở chính giữa (trong mặt phẳng XZ)
const DIV_H = 0.68;
const DIV_Y = WALL_T + DIV_H / 2;
addDivider(MAIN_W - WALL_T * 2, DIV_H, 0.1, 0, DIV_Y, -0.94);
addDivider(MAIN_W - WALL_T * 2, DIV_H, 0.1, 0, DIV_Y, 0.94);
addDivider(0.1, DIV_H, MAIN_D - WALL_T * 2, -1.44, DIV_Y, 0);
addDivider(0.1, DIV_H, MAIN_D - WALL_T * 2, 1.44, DIV_Y, 0);

// 4 phù điêu hoa sen ép kim nằm phẳng ở 4 ô góc trống đối xứng
const cornerReliefCoords = [
  [-2.96, -1.88],
  [2.96, -1.88],
  [-2.96, 1.88],
  [2.96, 1.88]
];
const reliefTex = (() => {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#c99742';
  ctx.fillRect(0, 0, 256, 256);
  drawImperialFrame(ctx, 256, 256, 16, '#f2d99b', 42);
  drawGoldLotus(ctx, 128, 146, 0.72, '#7a1c1c', 0.25);
  return finalizeTexture(canvas);
})();
const reliefMat = new THREE.MeshStandardMaterial({ map: reliefTex, roughness: 0.42, metalness: 0.28 });
cornerReliefCoords.forEach(([cx, cz]) => {
  const tile = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.08, 1.56), reliefMat);
  tile.position.set(cx, WALL_T + 0.04, cz);
  dividerGroup.add(tile);
});

// Tiểu cảnh Cổng Ngọ Môn nhỏ màu đỏ ngói - vàng đồng ở chính giữa hộp mẹ
function buildNgoMonShape(width, height, archR, sideArchR) {
  const s = new THREE.Shape();
  s.moveTo(-width / 2, 0);
  s.lineTo(width / 2, 0);
  s.lineTo(width / 2, height);
  s.lineTo(-width / 2, height);
  s.closePath();

  // 3 cổng vòm
  const centerHole = new THREE.Path();
  centerHole.absarc(0, archR * 0.65, archR, 0, Math.PI, false);
  centerHole.lineTo(-archR, 0);
  centerHole.lineTo(archR, 0);
  s.holes.push(centerHole);

  [-width * 0.31, width * 0.31].forEach((ox) => {
    const hole = new THREE.Path();
    hole.absarc(ox, sideArchR * 0.6, sideArchR, 0, Math.PI, false);
    hole.lineTo(ox - sideArchR, 0);
    hole.lineTo(ox + sideArchR, 0);
    s.holes.push(hole);
  });
  return s;
}

function createMiniNgoMon() {
  const g = new THREE.Group();
  // Nền đá đế
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.14, 0.72), goldMetalMat);
  basePlate.position.set(0, 0.07, 0);
  g.add(basePlate);

  // Thân cổng có 3 cửa vòm thật (ExtrudeGeometry)
  const gateShape = buildNgoMonShape(2.38, 0.66, 0.22, 0.15);
  const gateGeo = new THREE.ExtrudeGeometry(gateShape, { depth: 0.42, bevelEnabled: false });
  const gateWall = new THREE.Mesh(gateGeo, redTileMat);
  gateWall.position.set(0, 0.14, -0.21);
  g.add(gateWall);

  // Cánh cửa tối bên trong vòm
  const darkBack = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.52, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x2a0b0b, roughness: 0.85 })
  );
  darkBack.position.set(0, 0.4, -0.17);
  g.add(darkBack);

  // Lan can vàng trên sân thượng cổng
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.07, 0.5), goldMetalMat);
  terrace.position.set(0, 0.83, 0);
  g.add(terrace);

  // Tầng lầu trung tâm (Lầu Ngũ Phụng thu nhỏ)
  const pavilion = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.36, 0.34), redTileMat);
  pavilion.position.set(0, 1.04, 0);
  g.add(pavilion);

  // 4 cột vàng phía trước lầu
  [-0.52, -0.18, 0.18, 0.52].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.36, 10), goldMetalMat);
    col.position.set(px, 1.04, 0.18);
    g.add(col);
  });

  // Mái ngói vàng tầng 1 & tầng 2
  const roof1 = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.09, 0.52), goldMetalMat);
  roof1.position.set(0, 1.24, 0);
  g.add(roof1);

  const upperTier = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.18, 0.28), redTileMat);
  upperTier.position.set(0, 1.36, 0);
  g.add(upperTier);

  const roofTop = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.24, 4), goldMetalMat);
  roofTop.rotation.y = Math.PI / 4;
  roofTop.scale.set(1.22, 1, 0.62);
  roofTop.position.set(0, 1.56, 0);
  g.add(roofTop);

  // 2 mái cánh hai bên
  [-0.86, 0.86].forEach((ox) => {
    const sideHouse = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 0.28), redTileMat);
    sideHouse.position.set(ox, 0.98, 0);
    g.add(sideHouse);

    const sideRoof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.18, 4), jadeTileMat);
    sideRoof.rotation.y = Math.PI / 4;
    sideRoof.scale.set(1.06, 1, 0.72);
    sideRoof.position.set(ox, 1.18, 0);
    g.add(sideRoof);
  });

  return g;
}

const centerNgoMon = createMiniNgoMon();
centerNgoMon.scale.setScalar(0.76);
centerNgoMon.position.set(0, WALL_T, 0);
mainBoxGroup.add(centerNgoMon);

// 2 CÁNH NẮP HỘP MẸ NẰM NGANG (Bản lề dọc 2 cạnh hông trái/phải, xoay quanh trục Z)
const DOOR_W = MAIN_W / 2 - 0.015;
const DOOR_T = 0.16;

const leftDoorPivot = new THREE.Group();
leftDoorPivot.position.set(-MAIN_W / 2, MAIN_H, 0);
mainBoxGroup.add(leftDoorPivot);

const leftDoorFrontMat = new THREE.MeshStandardMaterial({ map: createMainDoorTexture('left'), roughness: 0.36, metalness: 0.24 });
const leftDoorMesh = new THREE.Mesh(
  new THREE.BoxGeometry(DOOR_W, DOOR_T, MAIN_D),
  [goldMetalMat, redExtMat, leftDoorFrontMat, amberMat, redExtMat, redExtMat]
);
leftDoorMesh.position.set(DOOR_W / 2, DOOR_T / 2, 0);
leftDoorPivot.add(leftDoorMesh);

// Nửa khóa đồng bên trái (nằm phẳng trên nắp, ghép thành ấn sen tròn tại khe giữa)
const leftClasp = new THREE.Mesh(
  new THREE.CylinderGeometry(0.46, 0.46, 0.05, 28, 1, false, Math.PI, Math.PI),
  goldMetalMat
);
leftClasp.position.set(DOOR_W - 0.005, DOOR_T + 0.025, 0);
leftDoorPivot.add(leftClasp);

const rightDoorPivot = new THREE.Group();
rightDoorPivot.position.set(MAIN_W / 2, MAIN_H, 0);
mainBoxGroup.add(rightDoorPivot);

const rightDoorFrontMat = new THREE.MeshStandardMaterial({ map: createMainDoorTexture('right'), roughness: 0.36, metalness: 0.24 });
const rightDoorMesh = new THREE.Mesh(
  new THREE.BoxGeometry(DOOR_W, DOOR_T, MAIN_D),
  [redExtMat, goldMetalMat, rightDoorFrontMat, amberMat, redExtMat, redExtMat]
);
rightDoorMesh.position.set(-DOOR_W / 2, DOOR_T / 2, 0);
rightDoorPivot.add(rightDoorMesh);

// Nửa khóa đồng bên phải
const rightClasp = new THREE.Mesh(
  new THREE.CylinderGeometry(0.46, 0.46, 0.05, 28, 1, false, 0, Math.PI),
  goldMetalMat
);
rightClasp.position.set(-DOOR_W + 0.005, DOOR_T + 0.025, 0);
rightDoorPivot.add(rightClasp);

// Gán tag hop_me cho các phần thuộc Hộp Mẹ
[backWall, frontWall, leftWall, rightWall, bottomWall, leftDoorMesh, rightDoorMesh, leftClasp, rightClasp].forEach((m) => {
  tagProduct(m, 'hop_me');
  clickableMeshes.push(m);
});
tagProduct(dividerGroup, 'hop_me');
tagProduct(centerNgoMon, 'hop_me');

// ==========================================
// 5. DỰNG TIỂU CẢNH POP-UP & KHAY BÁNH 6 NGĂN
// ==========================================
function buildLotusPetalShape(petals = 6, outerR = 0.145, innerR = 0.105) {
  const s = new THREE.Shape();
  const steps = petals * 2;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  return s;
}

function buildPopupDiorama(id) {
  const g = new THREE.Group();

  if (id === 'mut_gung') {
    // 1. Chùa Thiên Mụ: Tháp Phước Duyên 7 tầng + dải sông xanh dựng đứng
    const riverShape = new THREE.Shape();
    riverShape.moveTo(-1.12, 0);
    riverShape.lineTo(1.12, 0);
    riverShape.lineTo(1.12, 0.34);
    riverShape.quadraticCurveTo(0.45, 0.56, 0, 0.32);
    riverShape.quadraticCurveTo(-0.55, 0.1, -1.12, 0.44);
    riverShape.closePath();

    const riverBackdrop = new THREE.Mesh(
      new THREE.ExtrudeGeometry(riverShape, { depth: 0.05, bevelEnabled: false }),
      new THREE.MeshStandardMaterial({ color: 0x3b8ea5, roughness: 0.25, metalness: 0.25 })
    );
    riverBackdrop.position.set(0, 0.02, -0.24);
    g.add(riverBackdrop);

    // Đồi cỏ xanh phía sau
    const hill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.92, 0.18, 24),
      new THREE.MeshStandardMaterial({ color: 0x2c6e49, roughness: 0.8 })
    );
    hill.scale.set(1.25, 1, 0.45);
    hill.position.set(-0.08, 0.09, -0.02);
    g.add(hill);

    // Bệ tháp
    const brickMat = new THREE.MeshStandardMaterial({ color: 0x9e3b2e, roughness: 0.6 });
    const eaveMat = new THREE.MeshStandardMaterial({ color: 0xd8b26e, roughness: 0.38, metalness: 0.4 });
    let curY = 0.16;
    for (let i = 0; i < 7; i++) {
      const r = 0.22 - i * 0.02;
      const h = 0.115 - i * 0.006;
      const tier = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r, h, 8), brickMat);
      tier.position.set(-0.06, curY + h / 2, 0);
      g.add(tier);

      const eave = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.98, r * 1.24, 0.032, 8), eaveMat);
      eave.position.set(-0.06, curY + h, 0);
      g.add(eave);
      curY += h + 0.015;
    }
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.16, 8), goldMetalMat);
    spire.position.set(-0.06, curY + 0.08, 0);
    g.add(spire);

    // Cổng tam quan nhỏ & hàng cây xanh
    const sideGate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.08), eaveMat);
    sideGate.position.set(0.46, 0.22, 0.08);
    g.add(sideGate);
    const gateRoof = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.12, 4), brickMat);
    gateRoof.rotation.y = Math.PI / 4;
    gateRoof.scale.set(1.2, 1, 0.65);
    gateRoof.position.set(0.46, 0.39, 0.08);
    g.add(gateRoof);

    const treeMat = new THREE.MeshStandardMaterial({ color: 0x1d4f33, roughness: 0.85 });
    [[-0.68, 0.08], [-0.46, 0.14], [0.76, -0.04]].forEach(([tx, tz], idx) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3 + idx * 0.03, 7), treeMat);
      cone.position.set(tx, 0.26, tz);
      g.add(cone);
    });
  } else if (id === 'banh_in') {
    // 2. Cổng Ngọ Môn 2 tầng mái ngói vàng xanh
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.1, 0.48), new THREE.MeshStandardMaterial({ color: 0xcdb484, roughness: 0.65 }));
    plinth.position.set(0, 0.05, 0);
    g.add(plinth);

    const gateShape = buildNgoMonShape(1.98, 0.42, 0.16, 0.11);
    const gate = new THREE.Mesh(
      new THREE.ExtrudeGeometry(gateShape, { depth: 0.28, bevelEnabled: false }),
      redTileMat
    );
    gate.position.set(0, 0.1, -0.14);
    g.add(gate);

    const terrace = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.05, 0.34), goldMetalMat);
    terrace.position.set(0, 0.54, 0);
    g.add(terrace);

    // Tầng 1 mái vàng + hai cánh xanh
    const hall1 = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.24, 0.24), redTileMat);
    hall1.position.set(0, 0.68, 0);
    g.add(hall1);
    [-0.38, -0.12, 0.12, 0.38].forEach((px) => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 8), goldMetalMat);
      c.position.set(px, 0.68, 0.13);
      g.add(c);
    });

    const mainRoof1 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.07, 0.38), goldMetalMat);
    mainRoof1.position.set(0, 0.82, 0);
    g.add(mainRoof1);

    // Tầng 2 mái ngói vàng xanh cung đình
    const hall2 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.2), redTileMat);
    hall2.position.set(0, 0.94, 0);
    g.add(hall2);

    const mainRoof2 = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.2, 4), goldMetalMat);
    mainRoof2.rotation.y = Math.PI / 4;
    mainRoof2.scale.set(1.26, 1, 0.6);
    mainRoof2.position.set(0, 1.12, 0);
    g.add(mainRoof2);

    const jadeCrest = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.045, 0.06), jadeTileMat);
    jadeCrest.position.set(0, 1.18, 0);
    g.add(jadeCrest);

    [-0.72, 0.72].forEach((ox) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.19, 0.2), redTileMat);
      wing.position.set(ox, 0.66, 0);
      g.add(wing);
      const wingRoof = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.16, 4), jadeTileMat);
      wingRoof.rotation.y = Math.PI / 4;
      wingRoof.scale.set(1.1, 1, 0.66);
      wingRoof.position.set(ox, 0.83, 0);
      g.add(wingRoof);
    });
  } else if (id === 'me_xung') {
    // 3. Sân khấu Nhã nhạc cung đình với mái đình vàng & các khối nhân vật nhỏ
    const stage1 = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.12, 0.56), redTileMat);
    stage1.position.set(0, 0.06, 0);
    g.add(stage1);

    const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.04, 0.58), goldMetalMat);
    stageTrim.position.set(0, 0.14, 0);
    g.add(stageTrim);

    // 4 cột son thếp vàng
    [[-0.82, -0.18], [0.82, -0.18], [-0.82, 0.18], [0.82, 0.18]].forEach(([px, pz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.68, 10), redTileMat);
      col.position.set(px, 0.48, pz);
      g.add(col);
    });

    // Tấm phông sau đỏ vàng
    const screen = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.52, 0.05), new THREE.MeshStandardMaterial({ color: 0x6b1818, roughness: 0.45 }));
    screen.position.set(0, 0.42, -0.2);
    g.add(screen);
    const drumDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 24), goldMetalMat);
    drumDisc.rotation.x = Math.PI / 2;
    drumDisc.position.set(0, 0.46, -0.16);
    g.add(drumDisc);

    // Mái đình vàng lớn 2 tầng
    const roofBase = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.07, 0.66), goldMetalMat);
    roofBase.position.set(0, 0.83, 0);
    g.add(roofBase);

    const roofTop = new THREE.Mesh(new THREE.ConeGeometry(1.18, 0.34, 4), new THREE.MeshStandardMaterial({ color: 0xe3b84f, roughness: 0.3, metalness: 0.58 }));
    roofTop.rotation.y = Math.PI / 4;
    roofTop.scale.set(1.36, 1, 0.52);
    roofTop.position.set(0, 1.03, 0);
    g.add(roofTop);

    // 2 đèn lồng đỏ nhỏ
    [-0.64, 0.64].forEach((lx) => {
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), new THREE.MeshStandardMaterial({ color: 0xd6362c, emissive: 0x5c1108 }));
      lantern.scale.set(0.9, 1.2, 0.9);
      lantern.position.set(lx, 0.72, 0.22);
      g.add(lantern);
    });

    // 5 khối nhân vật nhạc công cung đình nhỏ mặc áo dài ngũ sắc
    const robes = [0x1e4d7b, 0xc29227, 0x992020, 0x246b50, 0x5f3478];
    robes.forEach((colHex, idx) => {
      const mx = -0.58 + idx * 0.29;
      const body = new THREE.Mesh(
        new THREE.ConeGeometry(0.072, 0.24, 10),
        new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.5 })
      );
      body.position.set(mx, 0.28, 0.04 + (idx % 2) * 0.06);
      g.add(body);

      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xf0c9a3, roughness: 0.6 })
      );
      head.position.set(mx, 0.43, 0.04 + (idx % 2) * 0.06);
      g.add(head);

      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.025, 12), goldMetalMat);
      hat.position.set(mx, 0.47, 0.04 + (idx % 2) * 0.06);
      g.add(hat);
    });
  } else {
    // 4. Hồ Tịnh Tâm: Mái đình nhỏ giữa hồ xanh + hoa sen hồng & lá sen xanh
    const lake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.98, 0.06, 36),
      new THREE.MeshStandardMaterial({ color: 0x22688a, roughness: 0.16, metalness: 0.35 })
    );
    lake.scale.set(1.18, 1, 0.48);
    lake.position.set(0, 0.03, 0);
    g.add(lake);

    // Đảo & mái đình nhỏ giữa hồ
    const island = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.09, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xd9c297, roughness: 0.7 })
    );
    island.position.set(0, 0.1, -0.04);
    g.add(island);

    [[-0.3, -0.14], [0.3, -0.14], [-0.3, 0.08], [0.3, 0.08]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.46, 8), redTileMat);
      p.position.set(px, 0.36, pz);
      g.add(p);
    });

    const roof1 = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.24, 4), new THREE.MeshStandardMaterial({ color: 0xd9a846, roughness: 0.32, metalness: 0.55 }));
    roof1.rotation.y = Math.PI / 4;
    roof1.scale.set(1.18, 1, 0.74);
    roof1.position.set(0, 0.68, -0.03);
    g.add(roof1);

    const roof2 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 4), jadeTileMat);
    roof2.rotation.y = Math.PI / 4;
    roof2.scale.set(1.12, 1, 0.74);
    roof2.position.set(0, 0.86, -0.03);
    g.add(roof2);

    const padMat = new THREE.MeshStandardMaterial({ color: 0x2f7d4d, roughness: 0.65 });
    const petalOuterMat = new THREE.MeshStandardMaterial({ color: 0xe67c9b, roughness: 0.42 });
    const petalInnerMat = new THREE.MeshStandardMaterial({ color: 0xfac8d6, roughness: 0.38 });

    const lotusSpots = [
      [-0.76, 0.14, 1.0],
      [-0.52, -0.08, 0.82],
      [0.64, 0.14, 1.05],
      [0.82, -0.06, 0.78],
      [-0.22, 0.24, 0.72]
    ];
    lotusSpots.forEach(([lx, lz, sc]) => {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * sc, 0.14 * sc, 0.025, 18, 1, false, 0.35, Math.PI * 1.82), padMat);
      pad.position.set(lx, 0.08, lz);
      g.add(pad);

      // Hoa sen 3D nhiều cánh
      const flower = new THREE.Group();
      flower.position.set(lx, 0.11, lz);
      for (let p = 0; p < 6; p++) {
        const petal = new THREE.Mesh(new THREE.ConeGeometry(0.032 * sc, 0.13 * sc, 6), p % 2 === 0 ? petalOuterMat : petalInnerMat);
        const a = (p / 6) * Math.PI * 2;
        petal.position.set(Math.cos(a) * 0.045 * sc, 0.05 * sc, Math.sin(a) * 0.045 * sc);
        petal.rotation.z = -Math.cos(a) * 0.65;
        petal.rotation.x = Math.sin(a) * 0.65;
        flower.add(petal);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.035 * sc, 10, 10), goldMetalMat);
      center.position.y = 0.04 * sc;
      flower.add(center);
      g.add(flower);
    });
  }

  return g;
}

// Điền sản phẩm bánh / mứt vào khay 6 ngăn
function populateTray6(id, trayGroup) {
  const cols = [-0.82, 0, 0.82];
  const rows = [-0.36, 0.36];

  if (id === 'mut_gung') {
    const lightGingerMat = new THREE.MeshStandardMaterial({ color: 0xedd079, roughness: 0.72 });
    const darkGingerMat = new THREE.MeshStandardMaterial({ color: 0x8a5221, roughness: 0.65 });
    cols.forEach((cx, ci) => {
      rows.forEach((rz, ri) => {
        const mat = (ci + ri) % 2 === 0 ? lightGingerMat : darkGingerMat;
        for (let k = 0; k < 5; k++) {
          const piece = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.16), mat);
          piece.position.set(cx + ((k % 2) * 0.18 - 0.09), 0.14 + Math.floor(k / 3) * 0.08, rz + (Math.floor(k / 2) * 0.12 - 0.1));
          piece.rotation.set(k * 0.2, k * 0.7 + ci, k * 0.15);
          trayGroup.add(piece);
        }
      });
    });
  } else if (id === 'banh_in') {
    const textures = [
      createBanhInPatternTexture('#fff4dc', '#c9a145'),
      createBanhInPatternTexture('#f5d6d6', '#b84b4b'),
      createBanhInPatternTexture('#d8ebd9', '#3a7a4d')
    ];
    cols.forEach((cx, ci) => {
      rows.forEach((rz, ri) => {
        const tex = textures[(ci + ri) % textures.length];
        const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 });
        const sideMat = new THREE.MeshStandardMaterial({ color: 0xf4e3bd, roughness: 0.68 });
        if ((ci + ri) % 2 === 0) {
          // Bánh in tròn
          const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.16, 24), [sideMat, mat, sideMat]);
          cake.position.set(cx, 0.17, rz);
          trayGroup.add(cake);
        } else {
          // Bánh in vuông
          const cake = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.44), [sideMat, sideMat, mat, sideMat, sideMat, sideMat]);
          cake.position.set(cx, 0.17, rz);
          trayGroup.add(cake);
        }
      });
    });
  } else if (id === 'me_xung') {
    const topMat = new THREE.MeshStandardMaterial({ map: createMeXungTexture('#cc7c24'), roughness: 0.36, metalness: 0.08 });
    const topMatDark = new THREE.MeshStandardMaterial({ map: createMeXungTexture('#a65c1b'), roughness: 0.38 });
    const paperMat = new THREE.MeshStandardMaterial({ color: 0xf8f3e8, roughness: 0.85 });
    cols.forEach((cx, ci) => {
      rows.forEach((rz, ri) => {
        const mat = (ci + ri) % 2 === 0 ? topMat : topMatDark;
        for (let layer = 0; layer < 2; layer++) {
          const paper = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.02, 0.48), paperMat);
          paper.position.set(cx, 0.1 + layer * 0.11, rz);
          trayGroup.add(paper);

          const slice = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.42), [mat, mat, mat, mat, mat, mat]);
          slice.position.set(cx, 0.155 + layer * 0.11, rz);
          slice.rotation.y = layer * 0.08;
          trayGroup.add(slice);
        }
      });
    });
  } else {
    // Mứt sen Tịnh Tâm: hoa tròn trắng ngà & vàng nhạt
    const ivoryGeo = new THREE.ExtrudeGeometry(buildLotusPetalShape(8, 0.22, 0.165), { depth: 0.11, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
    const ivoryMat = new THREE.MeshStandardMaterial({ map: createLotusSweetTexture('#f7f0e1'), roughness: 0.52 });
    const yellowMat = new THREE.MeshStandardMaterial({ map: createLotusSweetTexture('#f2da8c'), roughness: 0.52 });
    cols.forEach((cx, ci) => {
      rows.forEach((rz, ri) => {
        const sweet = new THREE.Mesh(ivoryGeo, (ci + ri) % 2 === 0 ? ivoryMat : yellowMat);
        sweet.rotation.x = -Math.PI / 2;
        sweet.position.set(cx, 0.1, rz);
        trayGroup.add(sweet);
      });
    });
  }
}

// ==========================================
// 6. TẠO 4 HỘP CON (KHAY 6 NGĂN + 2 LỚP NẮP)
// ==========================================
const childBoxes = {};
const dragProxies = [];
const proxyToId = new Map();

function createChildBox(id) {
  const cfg = PRODUCTS[id];
  const group = new THREE.Group();
  group.position.copy(cfg.homePos);
  group.rotation.x = 0; // Nằm ngang phẳng gọn gàng bên trong lòng Hộp Mẹ
  scene.add(group);

  const outerMat = new THREE.MeshStandardMaterial({ color: cfg.colorHex, roughness: 0.4, metalness: 0.16 });
  const innerMat = new THREE.MeshStandardMaterial({ color: cfg.innerHex, roughness: 0.55, metalness: 0.1 });
  const wt = 0.08;

  // Đáy & 4 thành hộp rỗng để chứa khay 6 ngăn bên trong
  const bottom = new THREE.Mesh(new THREE.BoxGeometry(BOX_W, 0.08, BOX_D), outerMat);
  bottom.position.y = 0.04;
  group.add(bottom);

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(BOX_W, BOX_H, wt), outerMat);
  frontWall.position.set(0, BOX_H / 2, BOX_D / 2 - wt / 2);
  group.add(frontWall);

  const backWallBox = new THREE.Mesh(new THREE.BoxGeometry(BOX_W, BOX_H, wt), outerMat);
  backWallBox.position.set(0, BOX_H / 2, -BOX_D / 2 + wt / 2);
  group.add(backWallBox);

  const sideLeft = new THREE.Mesh(new THREE.BoxGeometry(wt, BOX_H, BOX_D - wt * 2), outerMat);
  sideLeft.position.set(-BOX_W / 2 + wt / 2, BOX_H / 2, 0);
  group.add(sideLeft);

  const sideRight = new THREE.Mesh(new THREE.BoxGeometry(wt, BOX_H, BOX_D - wt * 2), outerMat);
  sideRight.position.set(BOX_W / 2 - wt / 2, BOX_H / 2, 0);
  group.add(sideRight);

  // Viền vàng quanh miệng hộp
  const rimTrim = new THREE.Mesh(new THREE.BoxGeometry(BOX_W + 0.03, 0.04, BOX_D + 0.03), goldMetalMat);
  rimTrim.position.y = BOX_H - 0.02;
  group.add(rimTrim);

  // Khay 6 ngăn bên trong
  const trayGroup = new THREE.Group();
  trayGroup.position.set(0, 0.04, 0);
  group.add(trayGroup);

  const trayFloor = new THREE.Mesh(new THREE.BoxGeometry(BOX_W - wt * 2.1, 0.05, BOX_D - wt * 2.1), innerMat);
  trayFloor.position.y = 0.06;
  trayGroup.add(trayFloor);

  // Vách chia 3 cột × 2 hàng = 6 ngăn
  const divX1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, BOX_D - wt * 2.2), goldMetalMat);
  divX1.position.set(-0.42, 0.24, 0);
  trayGroup.add(divX1);

  const divX2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, BOX_D - wt * 2.2), goldMetalMat);
  divX2.position.set(0.42, 0.24, 0);
  trayGroup.add(divX2);

  const divZ = new THREE.Mesh(new THREE.BoxGeometry(BOX_W - wt * 2.2, 0.34, 0.05), goldMetalMat);
  divZ.position.set(0, 0.24, 0);
  trayGroup.add(divZ);

  populateTray6(id, trayGroup);

  // --- NẮP 2: Tấm Pop-up di sản (nằm phía trên khay 6 ngăn) ---
  const lid2Pivot = new THREE.Group();
  lid2Pivot.position.set(0, 0.48, -BOX_D / 2 + wt + 0.01);
  group.add(lid2Pivot);

  const lid2W = BOX_W - wt * 2.1;
  const lid2D = BOX_D - wt * 2.1;
  const lid2BaseMat = new THREE.MeshStandardMaterial({ map: createPopupBaseTexture(id), roughness: 0.48 });
  const lid2Panel = new THREE.Mesh(
    new THREE.BoxGeometry(lid2W, 0.04, lid2D),
    [goldMetalMat, goldMetalMat, lid2BaseMat, innerMat, goldMetalMat, goldMetalMat]
  );
  lid2Panel.position.set(0, 0.02, lid2D / 2);
  lid2Pivot.add(lid2Panel);

  // Cụm mô hình Pop-up dựng đứng khi mở nắp 1
  const popupPivot = new THREE.Group();
  popupPivot.position.set(0, 0.05, 0.68);
  popupPivot.rotation.x = Math.PI / 2; // Đóng phẳng ban đầu
  popupPivot.scale.set(1, 1, 0.04);
  lid2Pivot.add(popupPivot);

  const popupModel = buildPopupDiorama(id);
  popupPivot.add(popupModel);

  // --- NẮP 1: Nắp ngoài in chữ và khung viền góc cung đình ---
  const lid1Pivot = new THREE.Group();
  lid1Pivot.position.set(0, BOX_H, -BOX_D / 2);
  group.add(lid1Pivot);

  const lidTex = createChildLidTexture({ id, ...cfg });
  const lid1TopMat = new THREE.MeshStandardMaterial({ map: lidTex, roughness: 0.34, metalness: 0.16 });
  const lid1Mesh = new THREE.Mesh(
    new THREE.BoxGeometry(BOX_W + 0.06, 0.14, BOX_D + 0.06),
    [outerMat, outerMat, lid1TopMat, amberMat, outerMat, outerMat]
  );
  lid1Mesh.position.set(0, 0.07, BOX_D / 2);
  lid1Pivot.add(lid1Mesh);

  // Dải nẹp vàng mép trước nắp 1
  const lid1Lip = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.05), goldMetalMat);
  lid1Lip.position.set(0, 0.04, BOX_D + 0.035);
  lid1Pivot.add(lid1Lip);

  tagProduct(group, id);
  clickableMeshes.push(bottom, frontWall, backWallBox, sideLeft, sideRight, lid1Mesh, lid2Panel);

  // Proxy vô hình dùng riêng cho DragControls (tránh bug transformGroup)
  const proxy = new THREE.Mesh(
    new THREE.BoxGeometry(BOX_W + 0.1, BOX_H + 0.2, BOX_D + 0.1),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  proxy.position.copy(cfg.homePos);
  proxy.rotation.x = 0;
  proxy.userData.productId = id;
  scene.add(proxy);
  dragProxies.push(proxy);
  proxyToId.set(proxy, id);

  childBoxes[id] = {
    id,
    group,
    lid1Pivot,
    lid2Pivot,
    popupPivot,
    proxy,
    homePos: cfg.homePos.clone(),
    stage: 0, // 0: đóng, 1: mở nắp 1 (pop-up), 2: mở nắp 2 (xem bánh)
    isOut: false
  };
}

CHILD_IDS.forEach((id) => createChildBox(id));

// ==========================================
// 7. TRẠNG THÁI, TƯƠNG TÁC & DRAGCONTROLS
// ==========================================
let isMainOpen = false;
let activeId = 'hop_me';
let isCameraMoving = false;
let targetCamPos = camera.position.clone();
let targetLookAt = controls.target.clone();
let isDragging = false;
let draggedId = null;
let dragStartPos = new THREE.Vector3();
let pointerDownXY = { x: 0, y: 0 };

const btnToggleBox = document.getElementById('btn-toggle-box');
const infoCard = document.getElementById('info-card');
infoCard.classList.add('hidden'); // Ẩn Info Card lúc mới mở trang để không che cánh phải Hộp Mẹ
const btnCloseCard = document.getElementById('btn-close-card');
const btnResetView = document.getElementById('btn-reset-view');
const btnActionChild = document.getElementById('btn-action-child');
const navBtns = document.querySelectorAll('.nav-btn');

const dragControls = new DragControls(dragProxies, camera, renderer.domElement);
dragControls.enabled = false; // Chỉ cho kéo khi Hộp Mẹ đã mở

dragControls.addEventListener('dragstart', (event) => {
  const id = proxyToId.get(event.object);
  if (!id || !isMainOpen) return;
  isDragging = true;
  draggedId = id;
  dragStartPos.copy(event.object.position);
  controls.enabled = false;
  isCameraMoving = false;
  renderer.domElement.style.cursor = 'grabbing';

  // Đóng hộp con khác đang ở ngoài nếu kéo hộp mới
  if (activeId !== id && childBoxes[activeId]) {
    stowChildBox(activeId, false);
  }
});

dragControls.addEventListener('drag', (event) => {
  const id = proxyToId.get(event.object);
  if (!id) return;
  const box = childBoxes[id];
  // Giới hạn vùng kéo trên mặt bàn (không chui xuống đáy y < 0.2 hay quá xa phía sau)
  event.object.position.y = Math.max(0.2, Math.min(3.4, event.object.position.y));
  event.object.position.z = Math.max(-2.6, Math.min(7.8, event.object.position.z));
  box.group.position.copy(event.object.position);
  box.group.rotation.x = 0;
  const t = THREE.MathUtils.clamp((event.object.position.z - 2.2) / 3.8, 0, 1);
  box.group.scale.setScalar(THREE.MathUtils.lerp(1, ACTIVE_SCALE, t));
});

dragControls.addEventListener('dragend', (event) => {
  const id = proxyToId.get(event.object);
  controls.enabled = true;
  isDragging = false;
  draggedId = null;
  renderer.domElement.style.cursor = 'auto';
  if (!id) return;

  const box = childBoxes[id];
  const movedDist = event.object.position.distanceTo(dragStartPos);
  const distFromHome = event.object.position.distanceTo(box.homePos);
  // Click nhẹ hoặc kéo hộp con ra phía trước => đưa ra vị trí trung tâm
  if (movedDist < 0.25 || (!box.isOut && distFromHome > 0.75) || event.object.position.z > 3.2) {
    focusProduct(id);
  } else {
    // Kéo thả lại gần Hộp Mẹ => cất gọn vào đúng homePos
    stowChildBox(id, true);
  }
});

function updateActionButton() {
  if (activeId === 'hop_me' || !childBoxes[activeId]) {
    btnActionChild.classList.add('hidden');
    return;
  }
  btnActionChild.classList.remove('hidden');
  const stage = childBoxes[activeId].stage;
  if (stage === 0) btnActionChild.textContent = 'Mở nắp 1 (Pop-up)';
  else if (stage === 1) btnActionChild.textContent = 'Mở nắp 2 (Xem bánh)';
  else btnActionChild.textContent = 'Đóng nắp & Cất vào Hộp Mẹ';
}

function updateInfoCard(id) {
  const data = PRODUCTS[id];
  if (!data) return;
  document.getElementById('card-badge').textContent = data.badge;
  document.getElementById('card-title').textContent = data.title;
  document.getElementById('card-heritage').textContent = data.heritage;
  document.getElementById('card-desc').textContent = data.desc;
  document.getElementById('card-ingredients').textContent = data.ingredients;
  navBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.target === id));
  updateActionButton();
  infoCard.classList.remove('hidden');
}

function moveCameraTo(view) {
  targetCamPos.copy(view.pos);
  targetLookAt.copy(view.target);
  isCameraMoving = true;
}

function stowChildBox(id, resetToOverview = false) {
  const box = childBoxes[id];
  if (!box) return;
  box.stage = 0;
  box.isOut = false;
  if (resetToOverview) {
    activeId = 'hop_me';
    updateInfoCard('hop_me');
    moveCameraTo(getResponsiveOverview());
  }
}

function setMainBoxOpen(open) {
  isMainOpen = open;
  btnToggleBox.textContent = isMainOpen ? 'Đóng Hộp Mẹ' : 'Mở Hộp Mẹ';
  dragControls.enabled = isMainOpen;
  if (!isMainOpen) {
    CHILD_IDS.forEach((id) => stowChildBox(id, false));
    activeId = 'hop_me';
    updateInfoCard('hop_me');
    moveCameraTo(getResponsiveOverview());
  }
}

function focusProduct(id) {
  if (!PRODUCTS[id]) return;

  if (id === 'hop_me') {
    CHILD_IDS.forEach((cid) => stowChildBox(cid, false));
    activeId = 'hop_me';
    updateInfoCard('hop_me');
    moveCameraTo(getResponsiveOverview());
    return;
  }

  // Tự động mở 2 cánh Hộp Mẹ khi chọn 1 Hộp Con
  if (!isMainOpen) {
    isMainOpen = true;
    btnToggleBox.textContent = 'Đóng Hộp Mẹ';
    dragControls.enabled = true;
  }

  // Đóng & cất hộp con khác nếu đang mở
  CHILD_IDS.forEach((cid) => {
    if (cid !== id) stowChildBox(cid, false);
  });

  activeId = id;
  childBoxes[id].isOut = true;
  updateInfoCard(id);
  moveCameraTo(getResponsiveChildView(childBoxes[id].stage));
}

// Bấm nút mở / đóng 2 cánh Hộp Mẹ
btnToggleBox.addEventListener('click', () => {
  setMainBoxOpen(!isMainOpen);
});

// Nút thao tác theo đúng trình tự: Mở nắp 1 -> Mở nắp 2 -> Đóng nắp & Cất vào Hộp Mẹ
btnActionChild.addEventListener('click', () => {
  if (activeId === 'hop_me' || !childBoxes[activeId]) return;
  const box = childBoxes[activeId];
  if (box.stage === 0) {
    box.stage = 1;
    updateActionButton();
    moveCameraTo(getResponsiveChildView(1));
  } else if (box.stage === 1) {
    box.stage = 2;
    updateActionButton();
    moveCameraTo(getResponsiveChildView(2));
  } else {
    stowChildBox(activeId, true);
  }
});

// Thanh menu 5 phân cấp dưới cùng
navBtns.forEach((btn) => {
  btn.addEventListener('click', () => focusProduct(btn.dataset.target));
});

btnCloseCard.addEventListener('click', () => infoCard.classList.add('hidden'));
btnResetView.addEventListener('click', () => focusProduct('hop_me'));

// Click trực tiếp lên Hộp Mẹ khi đóng (hoặc click Hộp Con khi không kéo)
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownXY = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dx = e.clientX - pointerDownXY.x;
  const dy = e.clientY - pointerDownXY.y;
  if (Math.hypot(dx, dy) > 6 || isDragging) return;

  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  // Khi Hộp Mẹ đang đóng, chạm vào hộp để mở 2 cánh & hiện Info Card
  if (!isMainOpen) {
    const hits = raycaster.intersectObjects(clickableMeshes, false);
    if (hits.length > 0 && hits[0].object.userData.productId === 'hop_me') {
      setMainBoxOpen(true);
      updateInfoCard('hop_me');
    }
    return;
  }

  // Khi Hộp Mẹ đã mở, chạm hộp con để đưa ra trung tâm
  const hits = raycaster.intersectObjects(clickableMeshes, false);
  if (hits.length > 0) {
    const productId = hits[0].object.userData.productId;
    if (productId && productId !== 'hop_me') {
      focusProduct(productId);
    } else if (productId === 'hop_me' && activeId === 'hop_me') {
      updateInfoCard('hop_me');
    }
  }
});

// Dừng tự động lia camera khi người dùng tự xoay
controls.addEventListener('start', () => {
  isCameraMoving = false;
});

// Tự động phát & bật / tắt nhạc nền (./audio/bgm.mp3)
const btnAudio = document.getElementById('btn-audio');
const bgm = document.getElementById('bgm');
const UNLOCK_EVENTS = ['pointerdown', 'click', 'touchstart', 'keydown'];
let isPlaying = false;
let userMuted = false;
let unlockBound = false;

bgm.volume = 0.4;

function syncAudioUI(playing) {
  isPlaying = playing;
  btnAudio.textContent = playing ? '🔊' : '🔇';
}

function removeUnlockListeners() {
  if (!unlockBound) return;
  unlockBound = false;
  UNLOCK_EVENTS.forEach((evt) => {
    window.removeEventListener(evt, handleFirstInteraction, true);
  });
}

function handleFirstInteraction(e) {
  // Bỏ qua nếu người dùng đang bấm trực tiếp vào nút loa để tránh xung đột toggle
  if (e && e.target && typeof e.target.closest === 'function' && e.target.closest('#btn-audio')) {
    return;
  }
  if (userMuted || !bgm.paused) {
    removeUnlockListeners();
    return;
  }
  tryAutoPlay(true);
}

function bindUnlockListeners() {
  if (unlockBound || userMuted) return;
  unlockBound = true;
  UNLOCK_EVENTS.forEach((evt) => {
    window.addEventListener(evt, handleFirstInteraction, { once: true, capture: true });
  });
}

function tryAutoPlay(fromInteraction = false) {
  if (userMuted) return;
  const playPromise = bgm.play();
  if (playPromise && typeof playPromise.then === 'function') {
    playPromise
      .then(() => {
        syncAudioUI(true);
        removeUnlockListeners();
      })
      .catch(() => {
        syncAudioUI(false);
        if (!fromInteraction) {
          bindUnlockListeners();
        } else {
          // Làm mới listener để thử lại ở tương tác hợp lệ tiếp theo (vd: click sau pointerdown)
          removeUnlockListeners();
          bindUnlockListeners();
        }
      });
  }
}

bgm.addEventListener('play', () => syncAudioUI(true));
bgm.addEventListener('pause', () => syncAudioUI(false));

// Thử tự động phát ngay khi DOM / trang tải xong
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => tryAutoPlay(false), { once: true });
} else {
  tryAutoPlay(false);
}
window.addEventListener('load', () => {
  if (bgm.paused && !userMuted) tryAutoPlay(false);
}, { once: true });

btnAudio.addEventListener('click', () => {
  if (bgm.paused) {
    userMuted = false;
    bgm.play()
      .then(() => {
        syncAudioUI(true);
        removeUnlockListeners();
      })
      .catch(() => {
        syncAudioUI(false);
      });
  } else {
    userMuted = true;
    bgm.pause();
    syncAudioUI(false);
    removeUnlockListeners();
  }
});

// ==========================================
// 8. VÒNG LẶP ANIMATION & RESIZE
// ==========================================
function animate() {
  requestAnimationFrame(animate);

  // Mở / đóng 2 cánh nắp Hộp Mẹ sang trái và phải quanh bản lề cạnh hông (trục Z)
  const targetLeftZ = isMainOpen ? Math.PI * 0.86 : 0;
  const targetRightZ = isMainOpen ? -Math.PI * 0.86 : 0;
  leftDoorPivot.rotation.z += (targetLeftZ - leftDoorPivot.rotation.z) * 0.085;
  rightDoorPivot.rotation.z += (targetRightZ - rightDoorPivot.rotation.z) * 0.085;

  // Chuyển động mượt cho 4 Hộp Con, nắp 1, nắp 2 và mô hình Pop-up
  CHILD_IDS.forEach((id) => {
    const box = childBoxes[id];

    // Vị trí & tỷ lệ của hộp nằm ngang (trừ khi đang bị người dùng kéo)
    if (draggedId !== id) {
      const targetPos = box.isOut ? ACTIVE_POS : box.homePos;
      const targetScale = box.isOut ? ACTIVE_SCALE : 1;

      box.group.position.lerp(targetPos, 0.09);
      box.group.rotation.x += (0 - box.group.rotation.x) * 0.1;
      const curScale = box.group.scale.x + (targetScale - box.group.scale.x) * 0.09;
      box.group.scale.setScalar(curScale);

      // Đồng bộ proxy kéo chuột theo vị trí thực của hộp con
      box.proxy.position.copy(box.group.position);
      box.proxy.rotation.copy(box.group.rotation);
      box.proxy.scale.copy(box.group.scale);
    }

    // Hoạt ảnh 2 lớp nắp theo đúng stage (0: đóng, 1: pop-up, 2: xem bánh)
    const targetLid1 = box.stage === 0 ? 0 : box.stage === 1 ? -Math.PI * 0.64 : -Math.PI * 0.72;
    const targetLid2 = box.stage === 2 ? -Math.PI * 0.56 : 0;
    const targetPopupRotX = box.stage === 1 ? 0 : Math.PI / 2;
    const targetPopupScaleZ = box.stage === 0 ? 0.04 : box.stage === 1 ? 1.0 : 0.48;
    const targetPopupPosY = box.stage === 2 ? 0.24 : 0.05;
    const targetPopupPosZ = box.stage === 2 ? 0.44 : 0.68;

    box.lid1Pivot.rotation.x += (targetLid1 - box.lid1Pivot.rotation.x) * 0.1;
    box.lid2Pivot.rotation.x += (targetLid2 - box.lid2Pivot.rotation.x) * 0.1;
    box.popupPivot.rotation.x += (targetPopupRotX - box.popupPivot.rotation.x) * 0.11;
    box.popupPivot.scale.z += (targetPopupScaleZ - box.popupPivot.scale.z) * 0.11;
    box.popupPivot.position.y += (targetPopupPosY - box.popupPivot.position.y) * 0.1;
    box.popupPivot.position.z += (targetPopupPosZ - box.popupPivot.position.z) * 0.1;
  });

  // Lia camera mượt
  if (isCameraMoving) {
    camera.position.lerp(targetCamPos, 0.075);
    controls.target.lerp(targetLookAt, 0.075);
    if (camera.position.distanceTo(targetCamPos) < 0.04 && controls.target.distanceTo(targetLookAt) < 0.04) {
      isCameraMoving = false;
    }
  }

  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (activeId === 'hop_me') {
    moveCameraTo(getResponsiveOverview());
  } else if (childBoxes[activeId]) {
    moveCameraTo(getResponsiveChildView(childBoxes[activeId].stage));
  }
});
