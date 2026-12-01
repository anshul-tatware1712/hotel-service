import { DataTypes, Model } from "@sequelize/core";
import type { InferAttributes, InferCreationAttributes, CreationOptional } from "@sequelize/core";
import { Attribute, PrimaryKey, AutoIncrement, NotNull } from "@sequelize/core/decorators-legacy";

export class Hotel extends Model<InferAttributes<Hotel>, InferCreationAttributes<Hotel>> {
  @Attribute(DataTypes.INTEGER)
  @PrimaryKey
  @AutoIncrement
  declare id: CreationOptional<number>;

  @Attribute(DataTypes.STRING)
  @NotNull
  declare name: string;

  @Attribute(DataTypes.STRING)
  @NotNull
  declare address: string;

  @Attribute(DataTypes.STRING)
  @NotNull
  declare city: string;

  @Attribute(DataTypes.STRING)
  @NotNull
  declare country: string;

  @Attribute(DataTypes.STRING(2048))
  declare imageUrl: CreationOptional<string | null>;

  @Attribute(DataTypes.TEXT)
  declare description: CreationOptional<string | null>;

  @Attribute(DataTypes.DECIMAL(10, 2))
  declare price: CreationOptional<number | null>;

  @Attribute(DataTypes.DECIMAL(3, 1))
  declare rating: CreationOptional<number | null>;

  @Attribute(DataTypes.INTEGER)
  declare reviewCount: CreationOptional<number>;

  @Attribute(DataTypes.DECIMAL(10, 7))
  declare latitude: CreationOptional<number | null>;

  @Attribute(DataTypes.DECIMAL(10, 7))
  declare longitude: CreationOptional<number | null>;

  @Attribute(DataTypes.DECIMAL(10, 2))
  declare cleaningFee: CreationOptional<number | null>;

  @Attribute(DataTypes.DECIMAL(10, 2))
  declare extraPersonFee: CreationOptional<number | null>;

  @Attribute(DataTypes.INTEGER)
  declare guestsIncluded: CreationOptional<number | null>;

  @Attribute(DataTypes.INTEGER)
  declare maxGuests: CreationOptional<number | null>;

  @Attribute(DataTypes.DATE)
  declare createdAt: CreationOptional<Date>;

  @Attribute(DataTypes.DATE)
  declare updatedAt: CreationOptional<Date>;

  @Attribute(DataTypes.DATE)
  declare deletedAt: CreationOptional<Date | null>;
}
