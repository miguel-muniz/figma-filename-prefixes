const DEFAULT_SEPARATOR = '—'
const DEFAULT_PREFIXES = [
  '💠 Components',
  '🎨 Design',
  '📐 Wireframes',
  '🧪 Exploration',
  '📚 Documentation',
] as const
const SETTINGS_FILE_VERSION = 1
const IMPORT_ERROR_MESSAGE = 'That settings file could not be imported.'
const PREFIXES_KEY = 'filename-prefixes'
const SEPARATOR_KEY = 'filename-separator'

type FilenamePrefixSettings = {
  prefixes: string[]
  separator: string
}

type StoredConfiguration = {
  filename: string
  prefixes: string[]
  separator: string
}

type SaveConfigurationMessage = {
  type: 'save-configuration'
  prefixes: string[]
  separator: string
}

type ImportConfigurationMessage = {
  type: 'import-configuration'
  settingsFile: unknown
}

type PluginMessage =
  | ImportConfigurationMessage
  | SaveConfigurationMessage
  | { type: 'cancel' }
  | { type: 'refresh' }

figma.showUI(__html__, { height: 620, themeColors: true, width: 360 })

void initialize()

figma.ui.onmessage = (msg: PluginMessage) => {
  if (msg.type === 'cancel') {
    figma.closePlugin()
    return
  }

  if (msg.type === 'refresh') {
    void sendConfiguration()
    return
  }

  if (msg.type === 'save-configuration') {
    void saveConfiguration(msg)
    return
  }

  if (msg.type === 'import-configuration') {
    void importConfiguration(msg.settingsFile)
  }
}

async function initialize() {
  await sendConfiguration()
}

async function sendConfiguration() {
  const configuration = await getStoredConfiguration()

  figma.ui.postMessage({
    type: 'initialize',
    filename: configuration.filename,
    prefixes: configuration.prefixes,
    separator: configuration.separator,
  })
}

async function getStoredConfiguration(): Promise<StoredConfiguration> {
  const [storedPrefixes, storedSeparator] = await Promise.all([
    figma.clientStorage.getAsync(PREFIXES_KEY),
    figma.clientStorage.getAsync(SEPARATOR_KEY),
  ])

  const prefixes = Array.isArray(storedPrefixes)
    ? normalizePrefixes(storedPrefixes.filter((value): value is string => typeof value === 'string'))
    : Array.from(DEFAULT_PREFIXES)
  const separator = normalizeSeparator(storedSeparator)

  return {
    filename: figma.root.name,
    prefixes,
    separator,
  }
}

async function saveConfiguration(configuration: SaveConfigurationMessage) {
  await saveSettings({
    prefixes: normalizePrefixes(configuration.prefixes),
    separator: normalizeSeparator(configuration.separator),
  })
}

async function importConfiguration(settingsFile: unknown) {
  const settings = normalizeSettingsFile(settingsFile)

  if (settings === null) {
    figma.notify(IMPORT_ERROR_MESSAGE, { error: true })
    figma.ui.postMessage({
      type: 'error',
      message: IMPORT_ERROR_MESSAGE,
    })
    return
  }

  await saveSettings(settings)
  await sendConfiguration()
  figma.notify('Filename Prefixes settings imported.')
}

async function saveSettings(settings: FilenamePrefixSettings) {
  await Promise.all([
    figma.clientStorage.setAsync(PREFIXES_KEY, settings.prefixes),
    figma.clientStorage.setAsync(SEPARATOR_KEY, settings.separator),
  ])
}

function normalizeSettings(settings: unknown): FilenamePrefixSettings | null {
  if (settings === null || typeof settings !== 'object') {
    return null
  }

  const settingsRecord = settings as Record<string, unknown>

  if (!Array.isArray(settingsRecord.prefixes)) {
    return null
  }

  const prefixes = normalizePrefixes(settingsRecord.prefixes.filter((value): value is string => typeof value === 'string'))

  return {
    prefixes,
    separator: normalizeSeparator(settingsRecord.separator),
  }
}

function normalizeSettingsFile(settingsFile: unknown): FilenamePrefixSettings | null {
  if (settingsFile === null || typeof settingsFile !== 'object') {
    return null
  }

  const settingsFileRecord = settingsFile as Record<string, unknown>

  if (settingsFileRecord.version === SETTINGS_FILE_VERSION) {
    return normalizeSettings(settingsFileRecord.settings)
  }

  if (settingsFileRecord.version === undefined) {
    return normalizeSettings(settingsFile)
  }

  return null
}

function normalizePrefixes(prefixes: string[]) {
  const normalizedPrefixes: string[] = []
  const normalizedPrefixKeys = new Set<string>()

  for (const prefix of prefixes) {
    const normalizedPrefix = prefix.trim()
    const normalizedPrefixKey = normalizedPrefix.toLowerCase()

    if (normalizedPrefix && !normalizedPrefixKeys.has(normalizedPrefixKey)) {
      normalizedPrefixes.push(normalizedPrefix)
      normalizedPrefixKeys.add(normalizedPrefixKey)
    }
  }

  return normalizedPrefixes
}

function normalizeSeparator(separator: unknown) {
  if (typeof separator !== 'string') {
    return DEFAULT_SEPARATOR
  }

  const normalizedSeparator = separator.trim()

  return normalizedSeparator || DEFAULT_SEPARATOR
}
