export enum AssetStatus {
  AVAILABLE = 'available',    // Sẵn sàng sử dụng
  PICKED = 'picked',          // Đã được chọn (picking)
  IN_TRANSIT = 'in_transit',  // Đang vận chuyển
  CHECKED_OUT = 'checked_out', // Đã checkout
  CHECKED_IN = 'checked_in'    // Đã check in
}
