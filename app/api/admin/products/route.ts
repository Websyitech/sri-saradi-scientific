import { NextRequest, NextResponse } from "next/server";
import prisma from "@/app/lib/prisma";
import { adminAuth } from "@/app/lib/adminAuth";
import { safeAmazonUrl } from "@/app/lib/amazonUrl";

/** Normalises data.amazonUrl; false when something was entered that is not an Amazon link. */
function cleanAmazonUrl(data: Record<string, unknown>) {
  if (!("amazonUrl" in data)) return true;
  const entered = typeof data.amazonUrl === "string" ? data.amazonUrl.trim() : data.amazonUrl;
  data.amazonUrl = safeAmazonUrl(entered);
  return !entered || data.amazonUrl !== null;
}
const BAD_AMAZON_URL = { error: "Amazon link must be a full https://www.amazon.in/... address" };

const productInclude = {
  category: true,
  variants: { orderBy: { sortOrder: "asc" as const } },
};

export async function GET(request: NextRequest) {
  const auth = adminAuth(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId") || "";
    const brand = searchParams.get("brand") || "";

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { catalogNumber: { contains: search, mode: "insensitive" } },
      ];
    }
    if (categoryId) where.categoryId = categoryId;
    if (brand) where.brand = brand;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: productInclude,
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({ products, total, page, totalPages: Math.ceil(total / limit) });
  } catch {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = adminAuth(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const { variants, ...data } = await request.json();
    if (!cleanAmazonUrl(data)) return NextResponse.json(BAD_AMAZON_URL, { status: 400 });
    const product = await prisma.product.create({
      data: {
        ...data,
        variants: variants && variants.length > 0
          ? { create: variants.map((v: Record<string, unknown>, i: number) => ({ ...v, sortOrder: i })) }
          : undefined,
      },
      include: productInclude,
    });
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = adminAuth(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const { id, variants, ...data } = await request.json();
    if (!cleanAmazonUrl(data)) return NextResponse.json(BAD_AMAZON_URL, { status: 400 });

    // Delete existing variants then re-create (simple upsert strategy)
    await prisma.productVariant.deleteMany({ where: { productId: id } });

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...data,
        variants: variants && variants.length > 0
          ? { create: variants.map((v: Record<string, unknown>, i: number) => {
              // Strip client-side fields from variant data
              const { id: _vid, productId: _pid, createdAt: _ca, updatedAt: _ua, ...variantData } = v;
              return { ...variantData, sortOrder: i };
            })}
          : undefined,
      },
      include: productInclude,
    });
    return NextResponse.json(product);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = adminAuth(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await request.json();
    const { id, deleteAll } = body;

    if (deleteAll) {
      try {
        const result = await prisma.$transaction(async (tx) => {
          const deletedVariants = await tx.productVariant.deleteMany({});
          console.log(`Deleted ${deletedVariants.count} variants`);
          
          const deletedProducts = await tx.product.deleteMany({});
          console.log(`Deleted ${deletedProducts.count} products`);
          
          return {
            deletedProducts: deletedProducts.count,
            deletedVariants: deletedVariants.count,
          };
        });
        
        return NextResponse.json({
          success: true,
          ...result,
        });
      } catch (txError) {
        console.error("Transaction error during deleteAll:", txError);
        throw txError;
      }
    }

    if (id) {
      await prisma.product.delete({ where: { id } });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Either id or deleteAll must be provided" }, { status: 400 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
