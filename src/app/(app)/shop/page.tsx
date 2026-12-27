import { Grid } from '@/components/Grid'
import { ProductGridItem } from '@/components/ProductGridItem'
import type { Product } from '@/payload-types'
import configPromise from '@payload-config'
import { getPayload, type Where } from 'payload'
import React from 'react'

export const metadata = {
  description: 'Search for products in the store.',
  title: 'Shop',
}

type SearchParams = { [key: string]: string | string[] | undefined }

type Props = {
  searchParams: Promise<SearchParams>
}

export default async function ShopPage({ searchParams }: Props) {
  const { q, sort, category } = await searchParams
  const searchValue = (Array.isArray(q) ? q[0] : q)?.trim()
  const payload = await getPayload({ config: configPromise })
  const where: Where = { _status: { equals: 'published' } }

  if (searchValue) {
    const patterns = searchValue.split(/\s+/).map((word) => `%${word.replace(/[\\%_]/g, '\\$&')}%`)
    // Lexical descriptions are JSONB. Match the text nodes before applying Payload's access rules.
    const { rows } = await payload.db.pool.query<Pick<Product, 'id'>>(
      `
        select id
        from triddi.products
        where _status = 'published'
          and (
            title ilike all ($1::text[])
            or (
              select string_agg(node.value #>> '{}', ' ')
              from jsonb_path_query(
                description,
                'strict $.root.**.text ? (@.type() == "string")',
                '{}'::jsonb,
                true
              ) as node(value)
            ) ilike all ($1::text[])
          )
      `,
      [patterns],
    )
    where.id = { in: rows.map(({ id }) => id) }
  }

  if (category) {
    where.categories = { contains: category }
  }

  const products = await payload.find({
    collection: 'products',
    draft: false,
    overrideAccess: false,
    select: {
      title: true,
      slug: true,
      gallery: true,
      categories: true,
      priceInUSD: true,
    },
    ...(sort ? { sort } : { sort: 'title' }),
    where,
  })

  const resultsText = products.docs.length > 1 ? 'results' : 'result'

  return (
    <div>
      {searchValue ? (
        <p className="mb-4">
          {products.docs?.length === 0
            ? 'There are no products that match '
            : `Showing ${products.docs.length} ${resultsText} for `}
          <span className="font-bold">&quot;{searchValue}&quot;</span>
        </p>
      ) : null}

      {!searchValue && products.docs?.length === 0 && (
        <p className="mb-4">No products found. Please try different filters.</p>
      )}

      {products?.docs.length > 0 ? (
        <Grid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.docs.map((product) => {
            return <ProductGridItem key={product.id} product={product} />
          })}
        </Grid>
      ) : null}
    </div>
  )
}
