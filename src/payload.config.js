import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { sharpTransformer } from '@payloadcms/transformer-sharp'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import { Admins } from './collections/Admins.js'
import { Favorites } from './collections/Favorites.js'
import { Folders } from './collections/Folders.js'
import { Media } from './collections/Media.js'
import { Orders } from './collections/Orders.js'
import { Products } from './collections/Products.js'
import { Reviews } from './collections/Reviews.js'
import { SellerAccounts } from './collections/SellerAccounts.js'
import { Sellers } from './collections/Sellers.js'
import { Tags } from './collections/Tags.js'
import { Users } from './collections/Users.js'
import { RateLimits } from './collections/RateLimits.js'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Admins.slug,
    constrainWidth: true,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Admins,
    Users,
    SellerAccounts,
    Media,
    Folders,
    Tags,
    Sellers,
    Products,
    Favorites,
    Orders,
    Reviews,
    RateLimits,
  ],
  
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI },
    // ID berupa string (UUID), karena kode aplikasi memperlakukan id sebagai string
    idType: 'uuid',
  }),
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  // Proyek ini JavaScript murni, jadi Payload tidak perlu membuat file payload-types.ts
  typescript: {
    autoGenerate: false,
  },
  storage: [
    // Foto disimpan di Vercel Blob jika token tersedia; tanpa token, foto disimpan di folder /media
    // (hanya cocok untuk pengembangan lokal).
    vercelBlobStorage({
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
  upload: {
    limits: { fileSize: 4 * 1024 * 1024 },
    transformers: [sharpTransformer()],
  },
})
