import { crc32, deflateRawSync } from 'node:zlib'

/**
 * 更新日時を固定し、再現可能なZIP32アーカイブを作成する。
 * @param {Map<string, Buffer>} files - ファイル名と内容の対応
 * @returns {Buffer} 公開用ZIP
 */
export function siteZip (files) {
  const entries = []
  const directory = []
  let offset = 0
  for (const [name, data] of files) {
    const filename = Buffer.from(name)
    const compressed = deflateRawSync(data)
    // ローカルファイルヘッダーと中央ディレクトリに共通のフィールド。
    const info = Buffer.alloc(26)
    info.writeUInt16LE(20, 0) // ZIP 2.0
    info.writeUInt16LE(0x800, 2) // UTF-8
    info.writeUInt16LE(8, 4) // DEFLATE
    info.writeUInt16LE(0x21, 8) // 1980-01-01
    info.writeUInt32LE(crc32(data), 10)
    info.writeUInt32LE(compressed.length, 14)
    info.writeUInt32LE(data.length, 18)
    info.writeUInt16LE(filename.length, 22)

    const header = Buffer.alloc(30)
    header.writeUInt32LE(0x04034B50)
    info.copy(header, 4)
    entries.push(header, filename, compressed)

    const record = Buffer.alloc(46)
    record.writeUInt32LE(0x02014B50)
    record.writeUInt16LE(20, 4)
    info.copy(record, 6)
    record.writeUInt32LE(offset, 42)
    directory.push(record, filename)
    offset += header.length + filename.length + compressed.length
  }
  const central = Buffer.concat(directory)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054B50)
  end.writeUInt16LE(files.size, 8)
  end.writeUInt16LE(files.size, 10)
  end.writeUInt32LE(central.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...entries, central, end])
}
