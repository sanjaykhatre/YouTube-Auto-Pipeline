declare module "node-gtts" {
  interface GTTS {
    save(
      filePath: string,
      text: string,
      callback: (err: Error | null) => void
    ): void;
  }
  function gtts(lang: string): GTTS;
  export = gtts;
}
