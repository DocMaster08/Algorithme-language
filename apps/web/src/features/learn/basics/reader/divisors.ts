export function divisorTrace(n: number) {
  let sd = 0;
  return Array.from({ length: n - 1 }, (_, j) => {
    const i = j + 1,
      r = n % i;
    if (!r) sd += i;
    return { i, r, sd };
  });
}
