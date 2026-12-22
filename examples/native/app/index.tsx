import {ScrollView, StyleSheet, View} from 'react-native'
import {SafeAreaView} from 'react-native-safe-area-context'
import {SPACING_PX} from '@greenharness/greenrack-tokens/keys'
import {Text, VirtualList} from '@greenharness/greenrack-ui'
import {AllExports} from '../src/AllExports'

const ROWS = ['Row 1', 'Row 2', 'Row 3', 'Row 4']

/**
 * VirtualList is a FlatList, so it sits beside the page's ScrollView, not in
 * it: React Native reports an error for a list nested in a ScrollView of the
 * same orientation.
 */
export default function Index() {
  return (
    <View style={styles.root}>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <AllExports />
      </ScrollView>
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.list}>
        <VirtualList
          aria-label="Virtual list"
          items={ROWS}
          estimateSize="controlLg"
          maxHeight="controlLg"
          getKey={(row) => row}
          renderItem={(row) => <Text>{row}</Text>}
        />
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {flex: 1},
  // The inset PageShell gives the page above.
  list: {paddingHorizontal: SPACING_PX.lg},
})
