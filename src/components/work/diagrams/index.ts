// 架構圖註冊表：作品 frontmatter 的 diagram 填這裡的代號。由 Session C 維護。
import ArcadeArchitecture from './ArcadeArchitecture.astro';

export const diagrams: Record<string, typeof ArcadeArchitecture> = {
  'realtime-arcade': ArcadeArchitecture,
};
