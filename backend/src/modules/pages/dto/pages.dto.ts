import { IsArray, IsBoolean, IsObject, IsOptional, IsString } from 'class-validator';

export class UpdatePageSectionsDto {
  @IsArray()
  sections!: RawPageSection[];

  @IsOptional()
  @IsObject()
  theme?: Record<string, unknown>;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}

export class CreateSitePageDto {
  @IsString()
  slug!: string;

  @IsString()
  title!: string;

  @IsOptional()
  @IsArray()
  sections?: RawPageSection[];

  @IsOptional()
  @IsObject()
  theme?: Record<string, unknown>;
}

export interface RawPageSection {
  id: string;
  type: string;
  props: Record<string, unknown>;
  children?: RawPageSection[];
}
