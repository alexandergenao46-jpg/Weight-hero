import { router } from 'expo-router';
import { Button, StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Weight Hero</Text>

      <Button
        title="Start a Workout"
        onPress={() => router.push('/workout')}
      />
    </View>
  );
}


//(npx.cmd expo start) to get QR
//w to open up website in terminal
//either go to folder and use right click and open using VS or be in VS to open up

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
  },
});