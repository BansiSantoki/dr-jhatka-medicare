const { withAppBuildGradle } = require('expo/config-plugins');

/**
 * Prevents Windows Ninja MAX_PATH (260 chars) failures in React Native New Architecture
 * builds by capping CMake's object path length so long autolinked codegen paths are hashed.
 */
const withAndroidCmakePathFix = (config) => {
  return withAppBuildGradle(config, (mod) => {
    const contents = mod.modResults.contents;
    if (contents.includes('CMAKE_OBJECT_PATH_MAX')) {
      return mod;
    }

    const anchor = /(buildConfigField\s+"String",\s+"REACT_NATIVE_RELEASE_LEVEL"[^\r\n]*)/;
    const cmakeSnippet =
      '\n        externalNativeBuild {\n' +
      '            cmake {\n' +
      '                arguments "-DCMAKE_OBJECT_PATH_MAX=250"\n' +
      '            }\n' +
      '        }';

    if (anchor.test(contents)) {
      mod.modResults.contents = contents.replace(anchor, `$1${cmakeSnippet}`);
    } else {
      mod.modResults.contents = contents.replace(
        /(defaultConfig\s*\{)/,
        `$1${cmakeSnippet}`
      );
    }

    return mod;
  });
};

module.exports = withAndroidCmakePathFix;
