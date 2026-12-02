export function localizePalette(
  groups,
  profileId,
  translate
) {
  const base = `profiles.${profileId}`;

  return groups.map(group => ({
    ...group,

    label: translate(
      `${base}.groups.${group.id}`,
      {defaultValue: group.label}
    ),

    tools: group.tools.map(tool => {
      const category =
        tool.kind === 'node' ? 'nodes' : 'edges';

      const key = `${base}.${category}.${tool.type}`;

      const label = translate(key, {
        defaultValue: tool.label
      });

      const description = translate(
        `${base}.descriptions.${tool.id}`,
        {defaultValue: tool.description || label}
      );

      return {
        ...tool,
        label,
        description
      };
    })
  }));
}
