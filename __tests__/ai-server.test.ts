const mockGenerateOpenAiImageObjectQuery = jest.fn();

jest.mock('@/platforms/ai', () => ({
  generateOpenAiImageObjectQuery: (...args: unknown[]) =>
    mockGenerateOpenAiImageObjectQuery(...args),
}));

import {
  generateAiImageQueries,
  mergeGeneratedAiText,
} from '@/photo/ai/server';

describe('generateAiImageQueries', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('rejects when the AI provider fails', async () => {
    mockGenerateOpenAiImageObjectQuery
      .mockRejectedValue(new Error('Invalid AI token'));

    await expect(generateAiImageQueries({
      imageBase64: 'data:image/jpeg;base64,aW1hZ2U=',
      textFieldsToGenerate: ['title'],
      uniqueTags: [],
    })).rejects.toThrow('Invalid AI token');
  });

  it('merges bilingual AI fields without replacing existing text', () => {
    expect(mergeGeneratedAiText({
      title: 'Existing title',
      tags: 'existing-tag',
    }, {
      title: 'Generated title',
      caption: 'Generated caption',
      tags: 'generated-tag',
      semantic: 'Generated semantic description',
      titleZh: '生成标题',
      captionZh: '生成说明',
      tagsZh: '生成标签',
      semanticZh: '生成语义描述',
    })).toMatchObject({
      title: 'Existing title',
      caption: 'Generated caption',
      tags: 'existing-tag',
      semanticDescription: 'Generated semantic description',
      titleZh: '生成标题',
      captionZh: '生成说明',
      tagsZh: '生成标签',
      semanticDescriptionZh: '生成语义描述',
    });
  });
});
