// Test bao quanh calculateFee: ghi lại hành vi đang có, số chép từ lần chạy node src/app.js fee trên code gốc.
const test = require('node:test');
const assert = require('node:assert');
const { calculateFee } = require('../src/fee');

test('xe máy đúng 4 giờ: giá 4 giờ đầu', () => {
  assert.strictEqual(calculateFee('motorbike', '07:30', '11:30'), 3000);
});

test('xe máy 4 giờ 40 phút: lẻ giờ tính tròn một giờ', () => {
  assert.strictEqual(calculateFee('motorbike', '07:30', '12:10'), 4000);
});

test('xe máy lấy đúng 22:00: có cộng phí đêm', () => {
  assert.strictEqual(calculateFee('motorbike', '18:00', '22:00'), 8000);
});

test('xe máy 17 giờ, lấy 23:00: dừng ở mức tối đa', () => {
  assert.strictEqual(calculateFee('motorbike', '06:00', '23:00'), 15000);
});

test('xe máy lấy 05:59: có cộng phí đêm', () => {
  assert.strictEqual(calculateFee('motorbike', '05:00', '05:59'), 8000);
});

test('xe đạp 6 giờ: cộng hai giờ thêm', () => {
  assert.strictEqual(calculateFee('bicycle', '07:00', '13:00'), 3000);
});

test('xe đạp lấy 23:30: có cộng phí đêm', () => {
  assert.strictEqual(calculateFee('bicycle', '21:00', '23:30'), 5000);
});

test('xe đạp 17 giờ, lấy 23:00: dừng ở mức tối đa', () => {
  assert.strictEqual(calculateFee('bicycle', '06:00', '23:00'), 8000);
});

// Theo docs/price-list.md: 3.000 + 7 giờ x 1.000 + 5.000 gửi đêm = 15.000 đ. Code ra 3.000 đ vì số phút bị âm.
// Giữ nguyên số đang có; muốn sửa thì hỏi cô Ngọc.
test('chỗ lạ: xe máy gửi qua đêm chỉ tính 3.000 đ, khác bảng giá', () => {
  assert.strictEqual(calculateFee('motorbike', '20:00', '07:00'), 3000);
});
