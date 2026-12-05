export const isAdminRequest = (req) => req.user?.collection === 'admins'

export const isAppUserRequest = (req) => req.user?.collection === 'users'

export const isSellerAccountRequest = (req) => req.user?.collection === 'seller-accounts'

export const adminsOnly = ({ req }) => isAdminRequest(req)

export const adminsOrPublicRead = () => true

export const appUserOwnsDocument =
  (field = 'buyer') =>
  ({ req }) => {
    if (isAdminRequest(req)) return true
    if (!isAppUserRequest(req) || !req.user) return false
    return { [field]: { equals: req.user.id } }
  }

export const sellerOwnsProfile = ({ req }) => {
  if (isAdminRequest(req)) return true
  if (!isSellerAccountRequest(req) || !req.user) return false
  return { owner: { equals: req.user.id } }
}

export const sellerOwnsProduct = ({ req }) => {
  if (isAdminRequest(req)) return true
  if (!isSellerAccountRequest(req) || !req.user) return false
  return { 'seller.owner': { equals: req.user.id } }
}

export const sellerCanReadOrder = ({ req }) => {
  if (isAdminRequest(req)) return true
  if (isAppUserRequest(req) && req.user) {
    const where = { buyer: { equals: req.user.id } }
    return where
  }
  if (isSellerAccountRequest(req) && req.user) {
    const where = { 'product.seller.owner': { equals: req.user.id } }
    return where
  }
  const lookup = req.context.guestOrderLookup

  if (lookup?.buyerVerification && (lookup.orderCode || lookup.checkoutKey)) {
    const identity = lookup.orderCode
      ? { orderCode: { equals: lookup.orderCode } }
      : { checkoutKey: { equals: lookup.checkoutKey } }
    const where = {
      and: [identity, { buyerVerification: { equals: lookup.buyerVerification } }],
    }
    return where
  }
  return false
}

export const sellerOwnsOrder = ({ req }) => {
  if (isAdminRequest(req)) return true
  if (!isSellerAccountRequest(req) || !req.user) return false
  return { 'product.seller.owner': { equals: req.user.id } }
}

export const productsRead = ({ req }) => {
  if (isAdminRequest(req)) return true
  if (isSellerAccountRequest(req) && req.user) {
    return {
      or: [{ isActive: { equals: true } }, { 'seller.owner': { equals: req.user.id } }],
    }
  }
  return { isActive: { equals: true } }
}