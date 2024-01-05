import { SetMetadata } from '@nestjs/common';

export const TRANSFORM_KEEP_KEY_METADATA = Symbol(
  'TRANSFORM_KEEP_KEY_METADATA',
);

export const Keep = () => SetMetadata(TRANSFORM_KEEP_KEY_METADATA, true);
