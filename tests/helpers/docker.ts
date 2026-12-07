interface DockerFixture {
  id?: string
  name: string
  state?: string
  status?: string
  image?: string
  created?: number
  ports?: { PrivatePort: number, PublicPort?: number, Type?: string, IP?: string }[]
  labels?: Record<string, string>
}

let counter = 0

export function dockerContainer(fixture: DockerFixture): Record<string, unknown> {
  counter += 1
  return {
    Id: fixture.id ?? counter.toString(16).padStart(12, '0').padEnd(64, '0'),
    Names: [`/${fixture.name}`],
    Image: fixture.image ?? 'postgres:16-alpine',
    State: fixture.state ?? 'running',
    Status: fixture.status ?? 'Up 2 hours',
    Created: fixture.created ?? 1765000000,
    Ports: fixture.ports ?? [],
    Labels: fixture.labels ?? {},
  }
}

export function composeLabels(project: string, directory: string, service: string, files: string[] = []): Record<string, string> {
  return {
    'com.docker.compose.project': project,
    'com.docker.compose.project.working_dir': directory,
    'com.docker.compose.service': service,
    'com.docker.compose.project.config_files': files.join(','),
  }
}
