// Metro config for the EduPlay Track J port.
//
// `@eduplayorg/sdk-react-native` and `@eduplayorg/sdk-core` are consumed via
// local `file:` deps that live OUTSIDE this project tree (the EduPlay monorepo
// is not yet published to npm). Metro will not watch or resolve a module that
// lives outside the project root unless we tell it to, so we:
//
//   1. add the two SDK source dirs to `watchFolders`, and
//   2. map the two package names to those dirs via `resolver.extraNodeModules`.
//
// The SDKs ship a prebuilt `dist/` (ESM + CJS); we do NOT rebuild them here.
//
// Because the SDK dirs are watched as siblings, Metro could try to resolve the
// SDK's peer deps (react, react-native, react-native-webview) from the SDK's
// own (absent) node_modules. We pin those shared singletons back to THIS app's
// node_modules so there's exactly one copy of React / React Native at runtime.

const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const sdkRn = "/home/lloydho/eduplay/sdk/react-native";
const sdkCore = "/home/lloydho/eduplay/sdk/core";

const config = getDefaultConfig(projectRoot);

config.watchFolders = [
  ...(config.watchFolders ?? []),
  sdkRn,
  sdkCore,
];

const appModules = path.resolve(projectRoot, "node_modules");

config.resolver.extraNodeModules = {
  ...(config.resolver.extraNodeModules ?? {}),
  // The unpublished EduPlay SDKs, resolved from their source dirs.
  "@eduplayorg/sdk-react-native": sdkRn,
  "@eduplayorg/sdk-core": sdkCore,
  // Force the shared singletons to resolve from THIS app's node_modules so the
  // SDK and the app share one React / React Native / WebView instance.
  react: path.resolve(appModules, "react"),
  "react-native": path.resolve(appModules, "react-native"),
  "react-native-webview": path.resolve(appModules, "react-native-webview"),
};

module.exports = config;
