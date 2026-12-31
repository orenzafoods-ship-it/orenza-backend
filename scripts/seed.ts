import { connect, disconnect } from '../src/db/index.ts'
import { seed } from '../src/db/seed.ts'

await connect()
try {
  console.log('Added (0 means the collection already had content):', await seed())
} finally {
  await disconnect()
}
