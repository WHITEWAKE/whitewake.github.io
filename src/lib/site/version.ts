import platformConfig from '../../../config/platform.json' with { type: 'json' };

export const PLATFORM_VERSION = platformConfig.version;
export const PLATFORM_SOURCE_LINE = platformConfig.sourceLine;
export const PLATFORM_PRODUCTION_BRANCH = platformConfig.productionBranch;
export const SCHEMA_VERSIONS = platformConfig.schemaVersions;
