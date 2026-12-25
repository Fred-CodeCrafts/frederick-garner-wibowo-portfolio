const cloud = "https://res.cloudinary.com/dwar5imga";

export function imageUrl(publicId, width = 1200, height) {
  const dimensions = height
    ? `w_${width},h_${height},c_fill`
    : `w_${width},c_scale`;
  return `${cloud}/image/upload/f_auto,q_auto,${dimensions}/${publicId}`;
}
