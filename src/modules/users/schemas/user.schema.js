import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class User {
  @Prop({ type: String, required: true })
  name;

  @Prop({ type: String, required: true, unique: true, lowercase: true, trim: true })
  email;
}

export const UserSchema = SchemaFactory.createForClass(User);
