// Jest stand-in for lucide-react-native, which ships ESM that the jest preset doesn't transform.
// Every icon renders an empty View carrying its name as testID.
import { View } from 'react-native';

module.exports = new Proxy(
  {},
  {
    get: (_target, name) => {
      if (name === '__esModule') return true;
      const Icon = () => <View testID={`icon-${String(name)}`} />;
      return Icon;
    },
  },
);
