export function download(
  name: string,
  value: string,
  type = "application/json",
) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(
    new Blob([value], { type: type + ";charset=utf-8" }),
  );
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}
