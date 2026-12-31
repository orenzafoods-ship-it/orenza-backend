import { app } from './app.ts'
import { readConfig } from './config.ts'
import { connect } from './db/index.ts'

const { port } = readConfig()
await connect()
app.listen(port, () => console.log(`Orenza API on http://localhost:${port}`))
