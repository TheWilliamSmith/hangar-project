export interface FileIdentity {
  ino: number
  uid: number
  gid: number
}

const SIGNATURE = 'DIRC'
const HEADER_LENGTH = 12
const STAT_LENGTH = 40
const SHA1_LENGTH = 20
const FLAGS_LENGTH = 2
const EXTENDED_FLAG = 0x4000
const NAME_MASK = 0x0fff

function readVarint(buffer: Buffer, offset: number): [number, number] {
  let byte = buffer.readUInt8(offset++)
  let value = byte & 0x7f
  while (byte & 0x80) {
    byte = buffer.readUInt8(offset++)
    value = ((value + 1) * 128) + (byte & 0x7f)
  }
  return [value, offset]
}

export function readIndexIdentities(buffer: Buffer): Map<string, FileIdentity> {
  const identities = new Map<string, FileIdentity>()
  if (buffer.length < HEADER_LENGTH || buffer.toString('latin1', 0, 4) !== SIGNATURE) {
    return identities
  }
  const version = buffer.readUInt32BE(4)
  if (version < 2 || version > 4) {
    return identities
  }
  const count = buffer.readUInt32BE(8)
  let offset = HEADER_LENGTH
  let previous = ''
  try {
    for (let index = 0; index < count; index++) {
      const start = offset
      const identity = {
        ino: buffer.readUInt32BE(start + 20),
        uid: buffer.readUInt32BE(start + 28),
        gid: buffer.readUInt32BE(start + 32),
      }
      offset = start + STAT_LENGTH + SHA1_LENGTH
      const flags = buffer.readUInt16BE(offset)
      offset += FLAGS_LENGTH
      if (version >= 3 && flags & EXTENDED_FLAG) {
        offset += FLAGS_LENGTH
      }
      let path: string
      if (version === 4) {
        const [strip, next] = readVarint(buffer, offset)
        const end = buffer.indexOf(0, next)
        if (end < 0 || strip > previous.length) {
          return new Map()
        }
        path = previous.slice(0, previous.length - strip) + buffer.toString('utf8', next, end)
        offset = end + 1
      }
      else {
        const length = flags & NAME_MASK
        const end = length < NAME_MASK ? offset + length : buffer.indexOf(0, offset)
        if (end < 0 || end > buffer.length) {
          return new Map()
        }
        path = buffer.toString('utf8', offset, end)
        offset = start + Math.ceil((end - start + 1) / 8) * 8
      }
      identities.set(path, identity)
      previous = path
    }
  }
  catch {
    return new Map()
  }
  return identities
}
