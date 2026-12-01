
from rest_framework import serializers
from .models import Cart, CartItem, Product, Catagroy

class CatagroySerializer(serializers.ModelSerializer):
    class Meta:
        model = Catagroy
        fields = '__all__'


class ProductSerializer(serializers.ModelSerializer):
    catagro = CatagroySerializer(read_only=True)

    class Meta:
        model = Product
        fields = '__all__'



class CartItemSerializer(serializers.ModelSerializer):

    ProductName = serializers.CharField(source='product.name', read_only=True)
    ProductPrice = serializers.DecimalField(source='product.price', max_digits=10, decimal_places=2, read_only=True)
    ProductImage = serializers.ImageField(source='product.image', read_only=True)

    class Meta:
        model = CartItem
        fields = '__all__'


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_price = serializers.ReadOnlyField()
    
    class Meta:
        model = Cart
        fields = '__all__'