// A POSIX-style environment prefix in an npm script fails under cmd.exe.
process.env.NODE_ENV = "development";
await import("../src/server/main");
export {};
