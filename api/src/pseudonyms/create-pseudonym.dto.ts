import { Matches } from 'class-validator';

export class CreatePseudonymDto {
  @Matches(/^[a-zA-Z0-9_-]{3,20}$/, {
    message:
      'Le pseudonyme doit contenir 3 à 20 caractères : lettres sans accent, chiffres, tiret ou underscore.',
  })
  name!: string;
}
