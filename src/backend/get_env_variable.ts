export default function getEnvVariable(envName: string): string {
  const value = process.env[envName]
  if (!value) {
    throw new Error(`The ${envName} environment variable is not set, exiting.`)
  }
  return value
}
