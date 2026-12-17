import { Transform } from 'class-transformer';
import { Length, Matches } from 'class-validator';

export class CreateMessageDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @Length(1, 500, {
    message: 'Le message doit contenir entre 1 et 500 caractères.',
  })
  @Matches(/^[^\0]*$/, {
    message: 'Le message contient un caractère interdit.',
  })
  content!: string;
}
