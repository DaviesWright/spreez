/**
 * Seeds the global vehicle catalogs (brands, models, fuel / gearbox / drive types).
 * Source data: GarageBuddy by dimitar-grigorov, MIT licence, Copyright (c) 2023 dimitar-grigorov.
 * Idempotent: every insert uses skipDuplicates, so re-running never duplicates rows.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import type { PrismaClient } from "@prisma/client";
import { z } from "zod";
import {
  catalogBrandSchema,
  catalogModelSchema,
  normalizeBrands,
  normalizeModels,
  normalizeNames,
} from "../src/lib/vehicle-catalog";

const DATA_DIR = path.resolve("prisma/data/vehicle-catalog");

function readJson(file: string): unknown {
  // GarageBuddy's files carry a UTF-8 BOM; strip it before parsing.
  return JSON.parse(readFileSync(path.join(DATA_DIR, file), "utf8").replace(/^﻿/, ""));
}

export async function seedVehicleCatalog(db: PrismaClient) {
  const brands = normalizeBrands(z.array(catalogBrandSchema).parse(readJson("BrandSeed.json")));
  const brandIds = new Set(brands.map((b) => b.id));
  const models = normalizeModels(
    z.array(catalogModelSchema).parse(readJson("BrandModelSeed.json")),
    brandIds,
  );
  const fuel = normalizeNames(z.array(z.string()).parse(readJson("FuelTypeSeed.json")));
  const gearbox = normalizeNames(z.array(z.string()).parse(readJson("GearboxTypeSeed.json")));
  const drive = normalizeNames(z.array(z.string()).parse(readJson("DriveTypeSeed.json")));

  await db.vehicleBrand.createMany({ data: brands, skipDuplicates: true });
  await db.vehicleModel.createMany({ data: models, skipDuplicates: true });
  await db.fuelType.createMany({ data: fuel.map((name) => ({ name })), skipDuplicates: true });
  await db.gearboxType.createMany({
    data: gearbox.map((name) => ({ name })),
    skipDuplicates: true,
  });
  await db.driveType.createMany({ data: drive.map((name) => ({ name })), skipDuplicates: true });

  return {
    brands: brands.length,
    models: models.length,
    fuelTypes: fuel.length,
    gearboxTypes: gearbox.length,
    driveTypes: drive.length,
  };
}
