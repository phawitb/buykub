/** How many shops one account may own; the database enforces the same number. */
export const MAX_SHOPS_PER_OWNER = 5;
/** The dashboard's chosen shop, when its owner has more than one. */
export const ACTIVE_SHOP_COOKIE = "bk_shop";
export const SHOP_LIMIT_MESSAGE = `เปิดได้สูงสุด ${MAX_SHOPS_PER_OWNER} ร้านต่อบัญชี`;
