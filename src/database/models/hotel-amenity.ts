import { DataTypes, Model } from "@sequelize/core";
import type { InferAttributes, InferCreationAttributes, CreationOptional } from "@sequelize/core";
import { Attribute, PrimaryKey, AutoIncrement, NotNull, Table } from "@sequelize/core/decorators-legacy";

@Table({ tableName: "hotel_amenities", timestamps: true })
export class HotelAmenity extends Model<InferAttributes<HotelAmenity>, InferCreationAttributes<HotelAmenity>> {
  @Attribute(DataTypes.INTEGER)
  @PrimaryKey
  @AutoIncrement
  declare id: CreationOptional<number>;

  @Attribute({ type: DataTypes.INTEGER, references: { table: "hotels", key: "id" } })
  @NotNull
  declare hotelId: number;

  @Attribute({ type: DataTypes.INTEGER, references: { table: "amenities", key: "id" } })
  @NotNull
  declare amenityId: number;

  @Attribute(DataTypes.DATE)
  declare createdAt: CreationOptional<Date>;

  @Attribute(DataTypes.DATE)
  declare updatedAt: CreationOptional<Date>;
}

export default HotelAmenity;
